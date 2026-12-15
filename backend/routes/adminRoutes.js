const express = require("express");
const router = express.Router();

const {
    getAllUsers,
    getDashboardStats,
    updateUser,
    deleteUser
} = require("../controllers/adminController");

const {
    authenticateUser,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Get All Users
router.get(
    "/users",
    authenticateUser,
    authorizeRoles("admin"),
    getAllUsers
);

// Dashboard Statistics
router.get(
    "/stats",
    authenticateUser,
    authorizeRoles("admin"),
    getDashboardStats
);

// Edit User
router.put(
    "/users/:userId",
    authenticateUser,
    authorizeRoles("admin"),
    updateUser
);

// Delete User
router.delete(
    "/users/:userId",
    authenticateUser,
    authorizeRoles("admin"),
    deleteUser
);

module.exports = router;