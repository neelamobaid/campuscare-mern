const mongoose = require("mongoose");
const User = require("../models/User");
const Complaint = require("../models/Complaint");

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Could not load users" });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.isValidObjectId(id) || !["student", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid user or role" });
    }

    if (id === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot change your own role" });
    }

    const user = await User.findById(id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (role === "admin" && await Complaint.exists({ student: id })) {
      return res.status(400).json({ message: "A student with complaints cannot become an admin" });
    }

    await User.updateOne({ _id: id }, { role });

    // A demoted admin can no longer hold open complaints
    if (role === "student") {
      await Complaint.updateMany(
        { assignedTo: id, status: { $in: ["Pending", "In Progress"] } },
        { assignedTo: null }
      );
    }

    res.json({ message: "Role updated" });
  } catch (error) {
    res.status(500).json({ message: "Could not update user" });
  }
};

module.exports = { getUsers, updateUserRole };