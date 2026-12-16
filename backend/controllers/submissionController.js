const mongoose = require("mongoose");
const Submission = require("../models/Submission");
const Assignment = require("../models/Assignment");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// Submit Assignment
const submitAssignment = async (req, res) => {
    try {
        const { assignmentId, answerText } = req.body;
        const studentId = req.user.id;

        // Validate required fields
        if (!assignmentId || !answerText || !answerText.trim()) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Validate Assignment ID
        if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
            return res.status(400).json({
                message: "Invalid assignment ID"
            });
        }

        // Find Assignment
        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                message: "Assignment not found"
            });
        }

        // Check Student Enrollment
        const enrollment = await Enrollment.findOne({
            student: studentId,
            course: assignment.course
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "You must enroll in this course before submitting"
            });
        }

        // Check Duplicate Submission
        const existingSubmission = await Submission.findOne({
            student: studentId,
            assignment: assignmentId
        });

        if (existingSubmission) {
            return res.status(400).json({
                message: "Assignment already submitted"
            });
        }

        // Create Submission
        const submission = await Submission.create({
            student: studentId,
            assignment: assignmentId,
            answerText: answerText.trim()
        });

        return res.status(201).json({
            message: "Assignment submitted successfully",
            submission
        });

    } catch (error) {
        console.error("Submit Assignment Error:", error);

        if (error.code === 11000) {
            return res.status(400).json({
                message: "Assignment already submitted"
            });
        }

        return res.status(500).json({
            message: "Failed to submit assignment"
        });
    }
};


// Get Student Submissions
const getMySubmissions = async (req, res) => {
    try {
        const { studentId } = req.params;

        // Verify student ID
        if (!mongoose.Types.ObjectId.isValid(studentId)) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        // Student can access only own submissions
        if (studentId !== req.user.id) {
            return res.status(403).json({
                message: "You cannot access another student's submissions"
            });
        }

        const submissions = await Submission.find({
            student: req.user.id
        })
            .populate("assignment")
            .populate("student", "name email");

        return res.status(200).json({
            submissions
        });

    } catch (error) {
        console.error("Fetch Submissions Error:", error);

        return res.status(500).json({
            message: "Failed to fetch submissions"
        });
    }
};


// Get Instructor's Course Submissions
const getAllSubmissions = async (req, res) => {
    try {
        const instructorId = req.user.id;

        const instructorCourses = await Course.find({
            instructorId: instructorId
        }).select("_id");

        const courseIds = instructorCourses.map(
            (course) => course._id
        );

        const assignments = await Assignment.find({
            course: { $in: courseIds }
        }).select("_id");

        const assignmentIds = assignments.map(
            (assignment) => assignment._id
        );

        const submissions = await Submission.find({
            assignment: { $in: assignmentIds }
        })
            .populate("assignment")
            .populate("student", "name email");

        return res.status(200).json({
            submissions
        });

    } catch (error) {
        console.error("Instructor Submissions Error:", error);

        return res.status(500).json({
            message: "Failed to fetch instructor submissions"
        });
    }
};


// Grade Assignment
const gradeSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const { marks } = req.body;

        // Validate Submission ID
        if (!mongoose.Types.ObjectId.isValid(submissionId)) {
            return res.status(400).json({
                message: "Invalid submission ID"
            });
        }

        // Validate Marks
        if (
            typeof marks !== "number" ||
            !Number.isFinite(marks) ||
            marks < 0
        ) {
            return res.status(400).json({
                message: "Please enter valid marks"
            });
        }

        const submission = await Submission.findById(submissionId)
            .populate({
                path: "assignment",
                populate: {
                    path: "course"
                }
            });

        if (!submission || !submission.assignment || !submission.assignment.course) {
            return res.status(404).json({
                message: "Submission or related course not found"
            });
        }

        // Verify Instructor Course Ownership
        const course = await Course.findOne({
            _id: submission.assignment.course._id,
            instructorId: req.user.id
        });

        if (!course) {
            return res.status(403).json({
                message: "You cannot grade this assignment"
            });
        }

        // Validate Maximum Marks
        if (marks > submission.assignment.totalMarks) {
            return res.status(400).json({
                message: `Marks cannot exceed ${submission.assignment.totalMarks}`
            });
        }

        submission.marks = marks;
        submission.status = "graded";

        await submission.save();

        return res.status(200).json({
            message: "Assignment graded successfully",
            submission
        });

    } catch (error) {
        console.error("Grade Submission Error:", error);

        return res.status(500).json({
            message: "Failed to grade assignment"
        });
    }
};


module.exports = {
    submitAssignment,
    getMySubmissions,
    getAllSubmissions,
    gradeSubmission
};