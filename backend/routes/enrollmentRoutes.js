const express = require("express");
const router = express.Router();

const {
    enrollCourse,
    getMyCourses,
    updateProgress
} = require("../controllers/enrollmentController");

router.post("/", enrollCourse);

router.get("/:studentId", getMyCourses);

router.put("/progress/:enrollmentId", updateProgress);

module.exports = router;