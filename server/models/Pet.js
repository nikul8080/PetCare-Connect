
const mongoose = require("mongoose");

const petSchema = new mongoose.Schema(
  {
    // Pet owner
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Pet name
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    // Pet species
    species: {
      type: String,
      required: true,
      enum: ["Dog", "Cat", "Bird", "Other"],
    },

    // Pet breed
    breed: {
      type: String,
      trim: true,
      default: "",
    },

    // Pet gender
    gender: {
      type: String,
      enum: ["Male", "Female", "Unknown"],
      default: "Unknown",
    },

    // Date of birth
    dateOfBirth: {
      type: Date,
      default: null,
    },

    // Pet weight in kilograms
    weight: {
      type: Number,
      min: 0,
      default: null,
    },

    // Additional information
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Index for finding pets belonging to a user
petSchema.index({ owner: 1 });

const Pet = mongoose.model("Pet", petSchema);

module.exports = Pet;
