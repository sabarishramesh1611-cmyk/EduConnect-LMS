const express = require("express");
const router = express.Router();

const {
    submitAssignment,
    getMySubmissions,
    getAllSubmissions,
    gradeSubmission
} = require("../controllers/submissionController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Student routes
router.post(
    "/",
    authenticateUser,
    authorizeRoles("student"),
    submitAssignment
);

router.get(
    "/:studentId",
    authenticateUser,
    authorizeRoles("student"),
    getMySubmissions
);

// Instructor routes
router.get(
    "/instructor/all",
    authenticateUser,
    authorizeRoles("instructor"),
    getAllSubmissions
);

router.put(
    "/grade/:submissionId",
    authenticateUser,
    authorizeRoles("instructor"),
    gradeSubmission
);

module.exports = router;