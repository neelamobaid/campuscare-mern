const express = require("express");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { getDashboardStats } = require("../controllers/adminController");
const { getUsers, updateUserRole } = require("../controllers/userController");

const router = express.Router();

router.use(protect, adminOnly);

router.get("/dashboard", getDashboardStats);
router.get("/users", getUsers);
router.patch("/users/:id", updateUserRole);

module.exports = router;