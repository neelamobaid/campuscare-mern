const Complaint = require("../models/Complaint");

const getDashboardStats = async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const pending = await Complaint.countDocuments({ status: "Pending" });
    const inProgress = await Complaint.countDocuments({ status: "In Progress" });
    const resolved = await Complaint.countDocuments({ status: "Resolved" });
    const rejected = await Complaint.countDocuments({ status: "Rejected" });

    const categories = await Complaint.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const recentComplaints = await Complaint.find()
      .populate("student", "name studentId")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      total,
      pending,
      inProgress,
      resolved,
      rejected,
      categories,
      recentComplaints
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load dashboard statistics" });
  }
};

module.exports = { getDashboardStats };
