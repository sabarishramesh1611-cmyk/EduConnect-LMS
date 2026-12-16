const express = require("express");
const router = express.Router();

const {
    createAssignment,
    getAssignments
} = require("../controllers/assignmentController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Only instructors can create assignments
router.post(
    "/",
    authenticateUser,
    authorizeRoles("instructor"),
    createAssignment
);

// Students, instructors and admins can view assignments
router.get(
    "/",
    authenticateUser,
    authorizeRoles("student", "instructor", "admin"),
    getAssignments
);

module.exports = router;