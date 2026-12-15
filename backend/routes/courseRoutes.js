const express = require("express");
const router = express.Router();

const {
    createCourse,
    getCourses,
    getCourseById
} = require("../controllers/courseController");

// Create a new course
router.post("/", createCourse);

// Get all courses
router.get("/", getCourses);

// Get single course
router.get("/:id", getCourseById);

module.exports = router;