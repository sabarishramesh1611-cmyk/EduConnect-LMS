const Course = require("../models/Course");

// Create Course
const createCourse = async (req, res) => {
    try {
        const { title, description, instructor, category, duration, price } = req.body;

        const course = await Course.create({
            title,
            description,
            instructor,
            category,
            duration,
            price
        });

        res.status(201).json({
            message: "Course created successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get All Courses
const getCourses = async (req, res) => {
    try {
        const courses = await Course.find();

        res.status(200).json({
            courses
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get Single Course
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json({
            course
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createCourse,
    getCourses,
    getCourseById
};