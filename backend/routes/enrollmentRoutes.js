const express = require("express");
const router = express.Router();

const {
    enrollCourse,
    getMyCourses,
    updateProgress
} = require("../controllers/enrollmentController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Student: Enroll in course
router.post(
    "/",
    authenticateUser,
    authorizeRoles("student"),
    enrollCourse
);

// Student: Get own enrolled courses
router.get(
    "/:studentId",
    authenticateUser,
    authorizeRoles("student"),
    getMyCourses
);

// Student: Update own course progress
router.put(
    "/progress/:enrollmentId",
    authenticateUser,
    authorizeRoles("student"),
    updateProgress
);

module.exports = router;