const mongoose = require("mongoose");
const crypto = require("crypto");

const userRef = { type: mongoose.Schema.Types.ObjectId, ref: "User" };

const complaintSchema = new mongoose.Schema({
  complaintId: { type: String, unique: true },
  student: { ...userRef, required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  category: {
    type: String,
    enum: [
      "Classroom Maintenance", "Laboratory Equipment", "Electricity",
      "Internet Connectivity", "Cleanliness", "Administrative", "Other"
    ],
    required: true
  },
  location: { type: String, default: "", trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Resolved", "Rejected"],
    default: "Pending"
  },
  assignedTo: { ...userRef, default: null },
  adminNotes: { type: String, default: "", maxlength: 1000 },
  resolutionNotes: { type: String, default: "", maxlength: 1000 },
  statusHistory: [{
    status: String,
    changedBy: userRef,
    note: String,
    changedAt: { type: Date, default: Date.now }
  }],
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String, default: "", maxlength: 500 },
    submittedAt: Date
  }
}, { timestamps: true });

complaintSchema.pre("save", function () {
  if (!this.complaintId) {
    this.complaintId = "CC-" + crypto.randomBytes(4).toString("hex").toUpperCase();
  }
});

module.exports = mongoose.model("Complaint", complaintSchema);