const mongoose = require("mongoose");
const Course = require("../models/Course");
const User = require("../models/User");
const Enrollment = require("../models/Enrollment");
const Assignment = require("../models/Assignment");
const Lesson = require("../models/Lesson");

// Create Course - Admin only
const createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            instructor,
            instructorId,
            category,
            duration,
            price
        } = req.body;

        if (!title || !description || !instructor || !instructorId || !category || !duration) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(instructorId)) {
            return res.status(400).json({
                message: "Invalid instructor ID"
            });
        }

        const instructorUser = await User.findOne({
            _id: instructorId,
            role: "instructor"
        });

        if (!instructorUser) {
            return res.status(404).json({
                message: "Instructor not found"
            });
        }

        if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
            return res.status(400).json({
                message: "Invalid course price"
            });
        }

        const course = await Course.create({
            title: title.trim(),
            description: description.trim(),
            instructor: instructor.trim(),
            instructorId,
            category: category.trim(),
            duration: duration.trim(),
            price: price === undefined ? 0 : Number(price)
        });

        res.status(201).json({
            message: "Course created successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to create course"
        });
    }
};

// Get All Courses
const getCourses = async (req, res) => {
    try {
        const courses = await Course.find();

        res.status(200).json({ courses });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch courses"
        });
    }
};

// Get Single Course
const getCourseById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json({ course });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch course"
        });
    }
};

// Update Course - Admin only
const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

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

        if (
            price !== undefined &&
            (!Number.isFinite(Number(price)) || Number(price) < 0)
        ) {
            return res.status(400).json({
                message: "Invalid course price"
            });
        }

        const course = await Course.findByIdAndUpdate(
            id,
            {
                title: title.trim(),
                description,
                instructor: instructor.trim(),
                category: category.trim(),
                duration: duration.trim(),
                price: price === undefined ? 0 : Number(price)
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
            message: "Unable to update course"
        });
    }
};

// Delete Course - Admin only
const deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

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
            message: "Unable to delete course"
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