const express = require("express");
const router = express.Router();

const {
    createLesson,
    getCourseLessons,
    completeLesson
} = require("../controllers/lessonController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Instructor creates a lesson
router.post(
    "/",
    authenticateUser,
    authorizeRoles("instructor"),
    createLesson
);

// Student views course lessons
router.get(
    "/course/:courseId",
    authenticateUser,
    authorizeRoles("student"),
    getCourseLessons
);

// Student completes a lesson
router.put(
    "/complete/:lessonId",
    authenticateUser,
    authorizeRoles("student"),
    completeLesson
);

module.exports = router;