const Assignment = require("../models/Assignment");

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

        const assignment = await Assignment.create({
            title,
            description,
            course,
            dueDate,
            totalMarks
        });

        res.status(201).json({
            message: "Assignment created successfully",
            assignment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get All Assignments
const getAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find()
            .populate("course");

        res.status(200).json({
            assignments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createAssignment,
    getAssignments
};