const express = require("express");
const router = express.Router();

const {
    createCourse,
    getCourses,
    getCourseById,
    updateCourse,
    deleteCourse
} = require("../controllers/courseController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Admin: Create a new course
router.post("/", authenticateUser, authorizeRoles("admin"), createCourse);

// Get all courses
router.get("/", getCourses);

// Get single course
router.get("/:id", getCourseById);

// Admin: Update course
router.put("/:id", authenticateUser, authorizeRoles("admin"), updateCourse);

// Admin: Delete course
router.delete("/:id", authenticateUser, authorizeRoles("admin"), deleteCourse);

module.exports = router;