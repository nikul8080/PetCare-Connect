
const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema(
  {
    // Pet connected to this reminder
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true,
    },

    // Reminder title
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    // Additional information
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    // Reminder category
    category: {
      type: String,
      enum: [
        "Feeding",
        "Medication",
        "Grooming",
        "Checkup",
        "Other",
      ],
      default: "Other",
    },

    // Reminder date
    dueDate: {
      type: Date,
      required: true,
    },

    // Completion status
    isCompleted: {
      type: Boolean,
      default: false,
    },

    // Completion date
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for finding reminders by pet and date
reminderSchema.index({
  pet: 1,
  dueDate: 1,
});

const Reminder = mongoose.model("Reminder", reminderSchema);

module.exports = Reminder;
