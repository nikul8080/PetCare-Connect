
const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  addReminder,
  getMyReminders,
  getReminderById,
  updateReminder,
  deleteReminder,
  completeReminder,
  getReminderStatus,
} = require("../controllers/reminderController");

// Add reminder
router.post("/", protect, addReminder);

// Get all reminders
router.get("/", protect, getMyReminders);

// Get reminder status
router.get("/status", protect, getReminderStatus);

// Get single reminder
router.get("/:id", protect, getReminderById);

// Update reminder
router.put("/:id", protect, updateReminder);

// Delete reminder
router.delete("/:id", protect, deleteReminder);

// Mark reminder as completed
router.patch("/:id/complete", protect, completeReminder);



module.exports = router;
