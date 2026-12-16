const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Submission = require("../models/Submission");
const LessonProgress = require("../models/LessonProgress");

// Get All Users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch users",
            error: error.message
        });
    }
};


// Admin Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({
            role: "student"
        });

        const totalInstructors = await User.countDocuments({
            role: "instructor"
        });

        const totalAdmins = await User.countDocuments({
            role: "admin"
        });

        const totalCourses = await Course.countDocuments();
        const totalEnrollments = await Enrollment.countDocuments();
        const totalSubmissions = await Submission.countDocuments();

        res.status(200).json({
            success: true,
            stats: {
                totalStudents,
                totalInstructors,
                totalAdmins,
                totalCourses,
                totalEnrollments,
                totalSubmissions
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch dashboard statistics",
            error: error.message
        });
    }
};


// Edit User Details
const updateUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { name, email, role } = req.body;

        if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
            return res.status(400).json({
                message: "Invalid User ID"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                message: "Admin account cannot be modified"
            });
        }

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    message: "Name cannot be empty"
                });
            }

            user.name = name.trim();
        }

        if (email !== undefined) {
            const normalizedEmail = email.trim().toLowerCase();

            if (!normalizedEmail) {
                return res.status(400).json({
                    message: "Email cannot be empty"
                });
            }

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: userId }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }

            user.email = normalizedEmail;
        }

        if (role !== undefined) {
            if (!["student", "instructor"].includes(role)) {
                return res.status(400).json({
                    message: "Invalid role"
                });
            }

            user.role = role;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to update user",
            error: error.message
        });
    }
};


// Delete User and Associated Student Records
const deleteUser = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
            return res.status(400).json({
                message: "Invalid User ID"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Protect Admin Account
        if (user.role === "admin") {
            return res.status(403).json({
                message: "Admin accounts cannot be deleted"
            });
        }

        // Student Account Deletion
        if (user.role === "student") {

            // Delete student enrollments
            await Enrollment.deleteMany({
                student: userId
            });

            // Delete assignment submissions
            await Submission.deleteMany({
                student: userId
            });

            // Delete lesson completion progress
            await LessonProgress.deleteMany({
                student: userId
            });
        }

        // Protect Instructor Courses
        if (user.role === "instructor") {

            const hasCourses = await Course.exists({
                instructorId: userId
            });

            if (hasCourses) {
                return res.status(409).json({
                    message: "Cannot delete instructor because courses are associated with this account."
                });
            }
        }

        // Delete User Account
        await User.findByIdAndDelete(userId);

        res.status(200).json({
            success: true,
            message: "User and associated records deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete user",
            error: error.message
        });
    }
};


module.exports = {
    getAllUsers,
    getDashboardStats,
    updateUser,
    deleteUser
};