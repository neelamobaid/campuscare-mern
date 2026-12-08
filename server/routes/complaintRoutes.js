const express = require("express");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const c = require("../controllers/complaintController");

const router = express.Router();

const studentOnly = (req, res, next) => {
  if (req.user.role !== "student") {
    return res.status(403).json({ message: "Students only" });
  }
  next();
};

router.use(protect);

router.post("/", studentOnly, c.createComplaint);
router.get("/my", studentOnly, c.getMyComplaints);
router.get("/", adminOnly, c.getAllComplaints);
router.get("/:id", c.getComplaint);
router.patch("/:id/status", adminOnly, c.updateComplaintStatus);
router.patch("/:id/assign", adminOnly, c.assignComplaint);
router.post("/:id/feedback", studentOnly, c.submitFeedback);

module.exports = router;