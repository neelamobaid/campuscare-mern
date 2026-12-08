const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");
const User = require("../models/User");

// Which statuses each status can move to
const transitions = {
  "Pending": ["In Progress", "Rejected"],
  "In Progress": ["Resolved", "Rejected"],
  "Resolved": [],
  "Rejected": []
};

const handleError = (res, error, message) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "Invalid input" });
  }
  console.error(error);
  res.status(500).json({ message });
};

const createComplaint = async (req, res) => {
  try {
    const { title, category, location, description } = req.body;

    if (!title || !category || !description) {
      return res.status(400).json({ message: "Title, category and description are required" });
    }

    const complaint = await Complaint.create({
      student: req.user._id,
      title,
      category,
      location,
      description,
      statusHistory: [{ status: "Pending", changedBy: req.user._id, note: "Complaint submitted" }]
    });

    res.status(201).json({ message: "Complaint submitted", complaint });
  } catch (error) {
    handleError(res, error, "Could not submit complaint");
  }
};

const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    handleError(res, error, "Could not load complaints");
  }
};

const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("student", "name email studentId department")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    handleError(res, error, "Could not load complaints");
  }
};

const getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("student", "name email studentId department")
      .populate("assignedTo", "name email")
      .populate("statusHistory.changedBy", "name role");

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (req.user.role !== "admin" && complaint.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You cannot access this complaint" });
    }

    res.json(complaint);
  } catch (error) {
    handleError(res, error, "Could not load complaint");
  }
};

const updateComplaintStatus = async (req, res) => {
  try {
    const { status, adminNotes, resolutionNotes } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (!transitions[complaint.status].includes(status)) {
      return res.status(400).json({ message: `Cannot change ${complaint.status} to ${status}` });
    }

    if ((status === "Resolved" || status === "Rejected") && !resolutionNotes) {
      return res.status(400).json({ message: "Add resolution notes before closing" });
    }

    complaint.status = status;
    if (adminNotes !== undefined) complaint.adminNotes = adminNotes;
    if (resolutionNotes !== undefined) complaint.resolutionNotes = resolutionNotes;

    complaint.statusHistory.push({
      status,
      changedBy: req.user._id,
      note: resolutionNotes || adminNotes || "Status updated"
    });

    await complaint.save();
    res.json({ message: "Complaint updated", complaint });
  } catch (error) {
    handleError(res, error, "Could not update complaint");
  }
};

const assignComplaint = async (req, res) => {
  try {
    const { adminId } = req.body;

    if (!mongoose.isValidObjectId(adminId)) {
      return res.status(400).json({ message: "Choose a valid admin" });
    }

    const admin = await User.findOne({ _id: adminId, role: "admin" });
    const complaint = await Complaint.findById(req.params.id);

    if (!admin || !complaint) {
      return res.status(404).json({ message: "Admin or complaint not found" });
    }

    if (transitions[complaint.status].length === 0) {
      return res.status(400).json({ message: "Closed complaints cannot be assigned" });
    }

    complaint.assignedTo = admin._id;
    complaint.statusHistory.push({
      status: complaint.status,
      changedBy: req.user._id,
      note: `Assigned to ${admin.name}`
    });

    await complaint.save();
    res.json({ message: "Complaint assigned", complaint });
  } catch (error) {
    handleError(res, error, "Could not assign complaint");
  }
};

const submitFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint || complaint.student.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (complaint.status !== "Resolved") {
      return res.status(400).json({ message: "Feedback is available after resolution" });
    }

    if (complaint.feedback && complaint.feedback.rating) {
      return res.status(400).json({ message: "Feedback has already been submitted" });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Please provide a rating from 1 to 5" });
    }

    complaint.feedback = { rating, comment, submittedAt: new Date() };
    await complaint.save();

    res.json({ message: "Feedback submitted", complaint });
  } catch (error) {
    handleError(res, error, "Could not submit feedback");
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaint,
  updateComplaintStatus,
  assignComplaint,
  submitFeedback
};