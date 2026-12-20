const Pet = require("../models/Pet");
const Vaccination = require("../models/Vaccination");
const Reminder = require("../models/Reminder");

// Add a new pet
const addPet = async (req, res) => {
  try {
    const {
      name,
      species,
      breed,
      gender,
      dateOfBirth,
      weight,
      notes,
    } = req.body;

    // 1. Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof species !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Pet name and species are required",
      });
    }

    // 2. Validate species
    const allowedSpecies = ["Dog", "Cat", "Bird", "Other"];

    if (!allowedSpecies.includes(species)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pet species",
      });
    }

    // 3. Validate optional text fields
    if (
      (breed !== undefined && typeof breed !== "string") ||
      (notes !== undefined && typeof notes !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid text field",
      });
    }

    // 4. Validate gender
    const allowedGenders = ["Male", "Female", "Unknown"];

    if (
      gender !== undefined &&
      !allowedGenders.includes(gender)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pet gender",
      });
    }

    // 5. Validate weight
    let petWeight = null;

    if (weight !== undefined && weight !== null && weight !== "") {
      petWeight = Number(weight);

      if (!Number.isFinite(petWeight) || petWeight < 0) {
        return res.status(400).json({
          success: false,
          message: "Weight must be a valid non-negative number",
        });
      }
    }

    // 6. Validate date of birth
    let petDateOfBirth = null;

    if (dateOfBirth !== undefined && dateOfBirth !== null && dateOfBirth !== "") {
      petDateOfBirth = new Date(dateOfBirth);

      if (
        Number.isNaN(petDateOfBirth.getTime()) ||
        petDateOfBirth > new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid date of birth",
        });
      }
    }

    // 7. Create pet in MongoDB
    const pet = await Pet.create({
      owner: req.user._id,
      name: name.trim(),
      species,
      breed: breed?.trim() || "",
      gender: gender || "Unknown",
      dateOfBirth: petDateOfBirth,
      weight: petWeight,
      notes: notes?.trim() || "",
    });

    // 8. Send response
    return res.status(201).json({
      success: true,
      message: "Pet added successfully",
      pet,
    });

  } catch (error) {
    console.error("Add Pet Error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid pet information",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getMyPets = async (req, res) => {
    try {
      const pets = await Pet.find({
        owner: req.user._id
      }).sort({ createdAt: -1 });
  
      return res.status(200).json({
        success: true,
        count: pets.length,
        pets
      });
  
    } catch (error) {
      console.error("Get Pets Error:", error);
  
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  };

  const getPetById = async (req, res) => {
    try {
      const pet = await Pet.findOne({
        _id: req.params.id,
        owner: req.user._id
      });
  
      if (!pet) {
        return res.status(404).json({
          success: false,
          message: "Pet not found"
        });
      }
  
      return res.status(200).json({
        success: true,
        pet
      });
  
    } catch (error) {
      console.error("Get Pet Error:", error);
  
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid pet ID"
        });
      }
  
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  };

  const updatePet = async (req, res) => {
    try {
      const {
        name,
        species,
        breed,
        gender,
        dateOfBirth,
        weight,
        notes
      } = req.body;
  
      // Check whether at least one field is provided
      const allowedFields = [
        "name",
        "species",
        "breed",
        "gender",
        "dateOfBirth",
        "weight",
        "notes"
      ];
  
      const providedFields = allowedFields.filter(
        (field) =>
          Object.prototype.hasOwnProperty.call(req.body, field)
      );
  
      if (providedFields.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please provide at least one field to update"
        });
      }
  
      // Validate name
      if (
        name !== undefined &&
        (typeof name !== "string" || !name.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Name must be a non-empty string"
        });
      }
  
      // Validate species
      if (
        species !== undefined &&
        !["Dog", "Cat", "Bird", "Other"].includes(species)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid species"
        });
      }
  
      // Validate gender
      if (
        gender !== undefined &&
        !["Male", "Female", "Unknown"].includes(gender)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid gender"
        });
      }
  
      // Validate breed and notes
      if (
        breed !== undefined &&
        typeof breed !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Breed must be a string"
        });
      }
  
      if (
        notes !== undefined &&
        typeof notes !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Notes must be a string"
        });
      }
  
      // Validate weight
      if (weight !== undefined) {
        if (
          weight !== null &&
          (
            typeof weight !== "number" ||
            !Number.isFinite(weight) ||
            weight < 0
          )
        ) {
          return res.status(400).json({
            success: false,
            message: "Weight must be a valid non-negative number or null"
          });
        }
      }
  
      // Validate date of birth
      if (dateOfBirth !== undefined && dateOfBirth !== null) {
        const dob = new Date(dateOfBirth);
  
        if (
          Number.isNaN(dob.getTime()) ||
          dob > new Date()
        ) {
          return res.status(400).json({
            success: false,
            message: "Please provide a valid date of birth"
          });
        }
      }
  
      // Create update object using only allowed fields
      const updates = {};
  
      for (const field of providedFields) {
        updates[field] = req.body[field];
      }
  
      if (name !== undefined) updates.name = name.trim();
      if (breed !== undefined) updates.breed = breed.trim();
      if (notes !== undefined) updates.notes = notes.trim();
  
      const updatedPet = await Pet.findOneAndUpdate(
        {
          _id: req.params.id,
          owner: req.user._id
        },
        updates,
        {
          new: true,
          runValidators: true
        }
      );
  
      if (!updatedPet) {
        return res.status(404).json({
          success: false,
          message: "Pet not found"
        });
      }
  
      return res.status(200).json({
        success: true,
        message: "Pet updated successfully",
        pet: updatedPet
      });
  
    } catch (error) {
      console.error("Update Pet Error:", error);
  
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid pet ID or field value"
        });
      }
  
      if (error.name === "ValidationError") {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
  
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  };

// Delete Pet

const deletePet = async (req, res) => {
  try {
    const { id } = req.params;

    // Find pet belonging to the logged-in owner
    const pet = await Pet.findOne({
      _id: id,
      owner: req.user._id,
    });

    if (!pet) {
      return res.status(404).json({
        success: false,
        message: "Pet not found",
      });
    }

    // Delete related vaccination records
    await Vaccination.deleteMany({
      pet: pet._id,
    });

    // Delete related reminders
    await Reminder.deleteMany({
      pet: pet._id,
    });

    // Delete the pet
    await Pet.deleteOne({
      _id: pet._id,
      owner: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Pet and related records deleted successfully",
    });

  } catch (error) {
    console.error("Delete Pet Error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid pet ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while deleting pet",
    });
  }
};


  module.exports = {
    addPet,
    getMyPets,
    getPetById,
    updatePet,
    deletePet
  };