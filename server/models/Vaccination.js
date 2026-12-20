const mongoose = require("mongoose");

const vaccinationSchema = new mongoose.Schema(
  {
    // Reference to the pet
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true
    },

    // Vaccine name
    vaccineName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    // Date when vaccine was given
    vaccinationDate: {
      type: Date,
      required: true
    },

    // Next scheduled vaccination date
    nextDueDate: {
      type: Date,
      default: null
    },

    // Veterinarian name
    veterinarian: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ""
    },

    // Additional information
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

// Index for finding vaccination records by pet
vaccinationSchema.index({ pet: 1 });

const Vaccination = mongoose.model(
  "Vaccination",
  vaccinationSchema
);

module.exports = Vaccination;