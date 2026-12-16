const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const mongoose = require("mongoose");

// Enroll Student in Course
const enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        const studentId = req.user.id;

        // Validate course ID
        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        // Check whether course exists
        const courseExists = await Course.findById(courseId);

        if (!courseExists) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        // Check duplicate enrollment
        const existingEnrollment = await Enrollment.findOne({
            student: studentId,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                message: "Already enrolled in this course"
            });
        }

        // Create enrollment
        const enrollment = await Enrollment.create({
            student: studentId,
            course: courseId
        });

        return res.status(201).json({
            message: "Course enrollment successful",
            enrollment
        });

    } catch (error) {
        console.error("Enrollment Error:", error);

        // Handle duplicate database entry
        if (error.code === 11000) {
            return res.status(400).json({
                message: "Already enrolled in this course"
            });
        }

        return res.status(500).json({
            message: "Failed to enroll in course"
        });
    }
};


// Get Student Enrolled Courses
const getMyCourses = async (req, res) => {
    try {
        const { studentId } = req.params;

        // Validate student ID
        if (!mongoose.Types.ObjectId.isValid(studentId)) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        // Students can access only their own enrollments
        if (studentId !== req.user.id) {
            return res.status(403).json({
                message: "You cannot access another student's enrollments"
            });
        }

        const enrollments = await Enrollment.find({
            student: req.user.id
        }).populate("course");

        return res.status(200).json({
            enrollments
        });

    } catch (error) {
        console.error("Fetch Enrollments Error:", error);

        return res.status(500).json({
            message: "Failed to fetch enrolled courses"
        });
    }
};


// Update Course Progress
const updateProgress = async (req, res) => {
    try {
        const { enrollmentId } = req.params;
        const { progress } = req.body;

        // Validate enrollment ID
        if (!mongoose.Types.ObjectId.isValid(enrollmentId)) {
            return res.status(400).json({
                message: "Invalid enrollment ID"
            });
        }

        // Validate progress
        if (
            typeof progress !== "number" ||
            !Number.isFinite(progress) ||
            progress < 0 ||
            progress > 100
        ) {
            return res.status(400).json({
                message: "Progress must be between 0 and 100"
            });
        }

        // Find only current student's enrollment
        const enrollment = await Enrollment.findOne({
            _id: enrollmentId,
            student: req.user.id
        });

        if (!enrollment) {
            return res.status(404).json({
                message: "Enrollment not found"
            });
        }

        enrollment.progress = progress;
        enrollment.status = progress === 100 ? "completed" : "active";

        await enrollment.save();

        return res.status(200).json({
            message: "Progress updated successfully",
            enrollment
        });

    } catch (error) {
        console.error("Progress Update Error:", error);

        return res.status(500).json({
            message: "Failed to update course progress"
        });
    }
};


module.exports = {
    enrollCourse,
    getMyCourses,
    updateProgress
};