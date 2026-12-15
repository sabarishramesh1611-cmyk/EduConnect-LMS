const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Assignment = require("../models/Assignment");
const Lesson = require("../models/Lesson");

// Create Course
const createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            instructor,
            category,
            duration,
            price
        } = req.body;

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

// ADMIN: Update Course
const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            instructor,
            category,
            duration,
            price
        } = req.body;

        if (!title || !instructor || !category || !duration) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (price !== undefined && Number(price) < 0) {
            return res.status(400).json({
                message: "Price cannot be negative"
            });
        }

        const course = await Course.findByIdAndUpdate(
            id,
            {
                title,
                description,
                instructor,
                category,
                duration,
                price
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json({
            message: "Course updated successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ADMIN: Delete Course
const deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        // Check related records before deletion
        const [hasEnrollments, hasAssignments, hasLessons] =
            await Promise.all([
                Enrollment.exists({ course: id }),
                Assignment.exists({ course: id }),
                Lesson.exists({ course: id })
            ]);

        if (hasEnrollments || hasAssignments || hasLessons) {
            return res.status(409).json({
                message: "Cannot delete this course because it has enrollments, assignments, or lessons."
            });
        }

        await Course.findByIdAndDelete(id);

        res.status(200).json({
            message: "Course deleted successfully"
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
    getCourseById,
    updateCourse,
    deleteCourse
};