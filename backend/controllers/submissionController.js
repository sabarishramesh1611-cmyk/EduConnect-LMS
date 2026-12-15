const Submission = require("../models/Submission");
const Assignment = require("../models/Assignment");
const Course = require("../models/Course");

// Submit Assignment
const submitAssignment = async (req, res) => {
    try {
        const { assignmentId, answerText } = req.body;

        const studentId = req.user.id;

        if (!assignmentId || !answerText) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                message: "Assignment not found"
            });
        }

        const existingSubmission = await Submission.findOne({
            student: studentId,
            assignment: assignmentId
        });

        if (existingSubmission) {
            return res.status(400).json({
                message: "Assignment already submitted"
            });
        }

        const submission = await Submission.create({
            student: studentId,
            assignment: assignmentId,
            answerText
        });

        res.status(201).json({
            message: "Assignment submitted successfully",
            submission
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get Student Submissions
const getMySubmissions = async (req, res) => {
    try {
        const studentId = req.user.id;

        const submissions = await Submission.find({
            student: studentId
        })
            .populate("assignment")
            .populate("student", "name email");

        res.status(200).json({
            submissions
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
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

        res.status(200).json({
            submissions
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Grade Assignment
const gradeSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const { marks } = req.body;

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

        if (!submission) {
            return res.status(404).json({
                message: "Submission not found"
            });
        }

        const course = await Course.findOne({
            _id: submission.assignment.course._id,
            instructorId: req.user.id
        });

        if (!course) {
            return res.status(403).json({
                message: "You cannot grade this assignment"
            });
        }

        if (marks > submission.assignment.totalMarks) {
            return res.status(400).json({
                message: `Marks cannot exceed ${submission.assignment.totalMarks}`
            });
        }

        submission.marks = marks;
        submission.status = "graded";

        await submission.save();

        res.status(200).json({
            message: "Assignment graded successfully",
            submission
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    submitAssignment,
    getMySubmissions,
    getAllSubmissions,
    gradeSubmission
};