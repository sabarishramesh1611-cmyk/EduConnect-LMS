const mongoose = require("mongoose");
const Lesson = require("../models/Lesson");
const LessonProgress = require("../models/LessonProgress");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// Create Lesson - Instructor only
const createLesson = async (req, res) => {
    try {
        const { title, description, courseId, order } = req.body;

        if (!title || !description || !courseId) {
            return res.status(400).json({
                message: "Title, description and courseId are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        if (String(course.instructorId) !== String(req.user.id)) {
            return res.status(403).json({
                message: "You are not authorized to add lessons to this course"
            });
        }

        const lesson = await Lesson.create({
            title: title.trim(),
            description: description.trim(),
            course: courseId,
            order
        });

        res.status(201).json({
            message: "Lesson created successfully",
            lesson
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to create lesson"
        });
    }
};

// Get Course Lessons - Enrolled Students only
const getCourseLessons = async (req, res) => {
    try {
        const { courseId } = req.params;
        const studentId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const enrollment = await Enrollment.findOne({
            student: studentId,
            course: courseId
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "Please enroll in this course first"
            });
        }

        const lessons = await Lesson.find({ course: courseId })
            .sort({ order: 1 });

        const progressRecords = await LessonProgress.find({
            student: studentId,
            course: courseId,
            completed: true
        }).select("lesson");

        const completedLessonIds = new Set(
            progressRecords.map(item => String(item.lesson))
        );

        const lessonsWithProgress = lessons.map(lesson => ({
            ...lesson.toObject(),
            completed: completedLessonIds.has(String(lesson._id))
        }));

        res.status(200).json({
            success: true,
            lessons: lessonsWithProgress
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch lessons"
        });
    }
};

// Complete Lesson - Enrolled Students only
const completeLesson = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const studentId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(lessonId)) {
            return res.status(400).json({
                message: "Invalid lesson ID"
            });
        }

        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({
                message: "Lesson not found"
            });
        }

        const enrollment = await Enrollment.findOne({
            student: studentId,
            course: lesson.course
        });

        if (!enrollment) {
            return res.status(403).json({
                message: "Please enroll in this course first"
            });
        }

        const progress = await LessonProgress.findOneAndUpdate(
            {
                student: studentId,
                lesson: lessonId
            },
            {
                $set: {
                    completed: true,
                    completedAt: new Date(),
                    course: lesson.course
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        const totalLessons = await Lesson.countDocuments({
            course: lesson.course
        });

        const completedLessons = await LessonProgress.countDocuments({
            student: studentId,
            course: lesson.course,
            completed: true
        });

        const percentage = totalLessons > 0
            ? Math.round((completedLessons / totalLessons) * 100)
            : 0;

        enrollment.progress = percentage;
        enrollment.status = percentage === 100 ? "completed" : "active";

        await enrollment.save();

        res.status(200).json({
            message: "Lesson completed successfully",
            progress,
            courseProgress: percentage
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to complete lesson"
        });
    }
};

module.exports = {
    createLesson,
    getCourseLessons,
    completeLesson
};