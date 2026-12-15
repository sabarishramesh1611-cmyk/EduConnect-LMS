const Enrollment = require("../models/Enrollment");

// Enroll Student in Course
const enrollCourse = async (req, res) => {
    try {
        const { studentId, courseId } = req.body;

        const existingEnrollment = await Enrollment.findOne({
            student: studentId,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                message: "Already enrolled in this course"
            });
        }

        const enrollment = await Enrollment.create({
            student: studentId,
            course: courseId
        });

        res.status(201).json({
            message: "Course enrollment successful",
            enrollment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get Student Enrolled Courses
const getMyCourses = async (req, res) => {
    try {
        const { studentId } = req.params;

        const enrollments = await Enrollment.find({
            student: studentId
        }).populate("course");

        res.status(200).json({
            enrollments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update Course Progress
const updateProgress = async (req, res) => {
    try {
        const { enrollmentId } = req.params;
        const { progress } = req.body;

        if (
            typeof progress !== "number" ||
            progress < 0 ||
            progress > 100
        ) {
            return res.status(400).json({
                message: "Progress must be between 0 and 100"
            });
        }

        const enrollment = await Enrollment.findByIdAndUpdate(
            enrollmentId,
            {
                progress,
                status: progress === 100 ? "completed" : "active"
            },
            { new: true, runValidators: true }
        );

        if (!enrollment) {
            return res.status(404).json({
                message: "Enrollment not found"
            });
        }

        res.status(200).json({
            message: "Progress updated successfully",
            enrollment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    enrollCourse,
    getMyCourses,
    updateProgress
};