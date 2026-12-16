const mongoose = require("mongoose");
const Assignment = require("../models/Assignment");
const Course = require("../models/Course");

// Create Assignment
const createAssignment = async (req, res) => {
    try {
        const {
            title,
            description,
            course,
            dueDate,
            totalMarks
        } = req.body;

        // Validate required fields
        if (!title || !description || !course || !dueDate) {
            return res.status(400).json({
                message: "All required fields must be provided"
            });
        }

        // Validate course ID
        if (!mongoose.Types.ObjectId.isValid(course)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        // Validate total marks
        const marks = Number(totalMarks);

        if (
            totalMarks === undefined ||
            !Number.isFinite(marks) ||
            marks <= 0
        ) {
            return res.status(400).json({
                message: "Total marks must be a valid positive number"
            });
        }

        // Validate due date
        const parsedDueDate = new Date(dueDate);

        if (Number.isNaN(parsedDueDate.getTime())) {
            return res.status(400).json({
                message: "Invalid due date"
            });
        }

        // Check whether course exists
        const existingCourse = await Course.findById(course);

        if (!existingCourse) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        // Verify instructor owns the course
        if (
            req.user.role === "instructor" &&
            String(existingCourse.instructorId) !== String(req.user.id)
        ) {
            return res.status(403).json({
                message: "You are not authorized to create assignments for this course"
            });
        }

        // Create assignment
        const assignment = await Assignment.create({
            title: title.trim(),
            description: description.trim(),
            course,
            dueDate: parsedDueDate,
            totalMarks: marks
        });

        return res.status(201).json({
            message: "Assignment created successfully",
            assignment
        });

    } catch (error) {
        console.error("Create Assignment Error:", error);

        return res.status(500).json({
            message: "Failed to create assignment"
        });
    }
};


// Get All Assignments
const getAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find()
            .populate("course");

        return res.status(200).json({
            assignments
        });

    } catch (error) {
        console.error("Get Assignments Error:", error);

        return res.status(500).json({
            message: "Failed to fetch assignments"
        });
    }
};


module.exports = {
    createAssignment,
    getAssignments
}