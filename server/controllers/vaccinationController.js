const Vaccination = require("../models/Vaccination");
const Pet = require("../models/Pet");

const addVaccination = async (req, res) => {
  try {
    const {
      pet,
      vaccineName,
      vaccinationDate,
      nextDueDate,
      veterinarian,
      notes
    } = req.body;

    // Check required fields
    if (
      typeof pet !== "string" ||
      !pet.trim() ||
      typeof vaccineName !== "string" ||
      !vaccineName.trim() ||
      !vaccinationDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Pet, vaccine name and vaccination date are required"
      });
    }

    // Validate pet ID
    if (!/^[0-9a-fA-F]{24}$/.test(pet)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pet ID"
      });
    }

    // Validate vaccination date
    const givenDate = new Date(vaccinationDate);

    if (Number.isNaN(givenDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid vaccination date"
      });
    }

    // Validate next due date
    let dueDate = null;

    if (nextDueDate !== undefined && nextDueDate !== null && nextDueDate !== "") {
      dueDate = new Date(nextDueDate);

      if (
        Number.isNaN(dueDate.getTime()) ||
        dueDate < givenDate
      ) {
        return res.status(400).json({
          success: false,
          message: "Next due date must be valid and cannot be before vaccination date"
        });
      }
    }

    // Validate optional fields
    if (
      veterinarian !== undefined &&
      typeof veterinarian !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Veterinarian must be a string"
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

    // Check pet ownership
    const selectedPet = await Pet.findOne({
      _id: pet,
      owner: req.user._id
    });

    if (!selectedPet) {
      return res.status(404).json({
        success: false,
        message: "Pet not found"
      });
    }

    // Create vaccination record
    const vaccination = await Vaccination.create({
      pet: selectedPet._id,
      vaccineName: vaccineName.trim(),
      vaccinationDate: givenDate,
      nextDueDate: dueDate,
      veterinarian: veterinarian?.trim() || "",
      notes: notes?.trim() || ""
    });

    return res.status(201).json({
      success: true,
      message: "Vaccination added successfully",
      vaccination
    });

  } catch (error) {
    console.error("Add Vaccination Error:", error);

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

const getMyVaccinations = async (req, res) => {
    try {
      // Find all pets belonging to logged-in user
      const pets = await Pet.find({
        owner: req.user._id
      }).select("_id");
  
      // Extract pet IDs
      const petIds = pets.map((pet) => pet._id);
  
      // Find vaccination records of those pets
      const vaccinations = await Vaccination.find({
        pet: { $in: petIds }
      })
        .populate("pet", "name species breed")
        .sort({ createdAt: -1 });
  
      return res.status(200).json({
        success: true,
        count: vaccinations.length,
        vaccinations
      });
  
    } catch (error) {
      console.error("Get Vaccinations Error:", error);
  
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  };

  const getVaccinationById = async (req, res) => {
    try {
      // Find vaccination and populate its pet
      const vaccination = await Vaccination.findById(
        req.params.id
      ).populate("pet", "owner name species breed");
  
      // Check whether vaccination exists
      if (!vaccination) {
        return res.status(404).json({
          success: false,
          message: "Vaccination record not found"
        });
      }
  
      // Check pet ownership
      if (
        !vaccination.pet ||
        vaccination.pet.owner.toString() !== req.user._id.toString()
      ) {
        return res.status(404).json({
          success: false,
          message: "Vaccination record not found"
        });
      }
  
      return res.status(200).json({
        success: true,
        vaccination
      });
  
    } catch (error) {
      console.error("Get Vaccination Error:", error);
  
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid vaccination ID"
        });
      }
  
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  };

//update Vaccination
  const updateVaccination = async (req, res) => {
    try {
      const allowedFields = [
        "vaccineName",
        "vaccinationDate",
        "nextDueDate",
        "veterinarian",
        "notes"
      ];
  
      // Check provided fields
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
  
      const {
        vaccineName,
        vaccinationDate,
        nextDueDate,
        veterinarian,
        notes
      } = req.body;
  
      // Find vaccination belonging to logged-in owner
      const vaccination = await Vaccination.findOne({
        _id: req.params.id
      }).populate("pet", "owner");
  
      if (
        !vaccination ||
        !vaccination.pet ||
        vaccination.pet.owner.toString() !== req.user._id.toString()
      ) {
        return res.status(404).json({
          success: false,
          message: "Vaccination record not found"
        });
      }
  
      // Validate vaccine name
      if (vaccineName !== undefined) {
        if (
          typeof vaccineName !== "string" ||
          vaccineName.trim().length < 2 ||
          vaccineName.trim().length > 100
        ) {
          return res.status(400).json({
            success: false,
            message: "Vaccine name must contain 2 to 100 characters"
          });
        }
      }
  
      // Validate vaccination date
      if (vaccinationDate !== undefined) {
        if (
          typeof vaccinationDate !== "string" &&
          !(vaccinationDate instanceof Date)
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid vaccination date"
          });
        }
  
        const date = new Date(vaccinationDate);
  
        if (Number.isNaN(date.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid vaccination date"
          });
        }
      }
  
      // Validate next due date
      if (
        nextDueDate !== undefined &&
        nextDueDate !== null &&
        nextDueDate !== ""
      ) {
        if (
          typeof nextDueDate !== "string" &&
          !(nextDueDate instanceof Date)
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid next due date"
          });
        }
  
        const date = new Date(nextDueDate);
  
        if (Number.isNaN(date.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid next due date"
          });
        }
      }
  
      // Validate veterinarian
      if (
        veterinarian !== undefined &&
        (
          typeof veterinarian !== "string" ||
          veterinarian.trim().length > 100
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Veterinarian must be a string of at most 100 characters"
        });
      }
  
      // Validate notes
      if (
        notes !== undefined &&
        (
          typeof notes !== "string" ||
          notes.length > 500
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Notes cannot exceed 500 characters"
        });
      }
  
      // Prepare update object
      const updates = {};
  
      for (const field of providedFields) {
        updates[field] = req.body[field];
      }
  
      if (vaccineName !== undefined) {
        updates.vaccineName = vaccineName.trim();
      }
  
      if (veterinarian !== undefined) {
        updates.veterinarian = veterinarian.trim();
      }
  
      if (notes !== undefined) {
        updates.notes = notes.trim();
      }
  
      if (nextDueDate === null || nextDueDate === "") {
        updates.nextDueDate = null;
      }
  
      // Check date relationship
      const finalVaccinationDate =
        vaccinationDate !== undefined
          ? new Date(vaccinationDate)
          : vaccination.vaccinationDate;
  
      const finalDueDate =
        nextDueDate !== undefined
          ? (
              nextDueDate === null || nextDueDate === ""
                ? null
                : new Date(nextDueDate)
            )
          : vaccination.nextDueDate;
  
      if (
        finalDueDate &&
        finalDueDate < finalVaccinationDate
      ) {
        return res.status(400).json({
          success: false,
          message: "Next due date cannot be before vaccination date"
        });
      }
  
      // Update only if the associated pet belongs to this owner
      const updatedVaccination =
        await Vaccination.findOneAndUpdate(
          {
            _id: req.params.id,
            pet: {
              $in: await Pet.find({
                owner: req.user._id
              }).distinct("_id")
            }
          },
          updates,
          {
            new: true,
            runValidators: true
          }
        );
  
      if (!updatedVaccination) {
        return res.status(404).json({
          success: false,
          message: "Vaccination record not found"
        });
      }
  
      return res.status(200).json({
        success: true,
        message: "Vaccination updated successfully",
        vaccination: updatedVaccination
      });
  
    } catch (error) {
      console.error("Update Vaccination Error:", error);
  
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid vaccination ID or field value"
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
  
  // Delete Vaccination
const deleteVaccination = async (req, res) => {
    try {
      // Find vaccination and get its pet's owner
      const vaccination = await Vaccination.findById(
        req.params.id
      ).populate("pet", "owner");
  
      // Check whether the record exists
      if (!vaccination || !vaccination.pet) {
        return res.status(404).json({
          success: false,
          message: "Vaccination record not found",
        });
      }
  
      // Check whether the logged-in user owns the pet
      if (
        vaccination.pet.owner.toString() !==
        req.user._id.toString()
      ) {
        return res.status(404).json({
          success: false,
          message: "Vaccination record not found",
        });
      }
  
      // Delete the vaccination
      await Vaccination.findByIdAndDelete(req.params.id);
  
      return res.status(200).json({
        success: true,
        message: "Vaccination deleted successfully",
      });
  
    } catch (error) {
      console.error("Delete vaccination error:", error);
  
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid vaccination ID",
        });
      }
  
      return res.status(500).json({
        success: false,
        message: "Server error while deleting vaccination",
      });
    }
  };

  // Get Vaccination Due Status
const getVaccinationStatus = async (req, res) => {
    try {
      // Find all pets belonging to the logged-in user
      const pets = await Pet.find({
        owner: req.user._id,
      }).select("_id");
  
      const petIds = pets.map((pet) => pet._id);
  
      // Find vaccinations belonging to those pets
      const vaccinations = await Vaccination.find({
        pet: { $in: petIds },
      })
        .populate("pet", "name species")
        .sort({ nextDueDate: 1 });
  
      // Get today's date at midnight
      const today = new Date();
      today.setHours(0, 0, 0, 0);
  
      // Calculate the date 30 days from today
      const upcomingLimit = new Date(today);
      upcomingLimit.setDate(upcomingLimit.getDate() + 30);
  
      // Calculate status for every vaccination
      const vaccinationList = vaccinations.map((vaccination) => {
        let status;
  
        if (!vaccination.nextDueDate) {
          status = "No due date";
        } else {
          const dueDate = new Date(vaccination.nextDueDate);
          dueDate.setHours(0, 0, 0, 0);
  
          if (dueDate < today) {
            status = "Overdue";
          } else if (dueDate <= upcomingLimit) {
            status = "Upcoming";
          } else {
            status = "Scheduled";
          }
        }
  
        return {
          _id: vaccination._id,
          vaccineName: vaccination.vaccineName,
          vaccinationDate: vaccination.vaccinationDate,
          nextDueDate: vaccination.nextDueDate,
          pet: vaccination.pet,
          status,
        };
      });
  
      // Count each status
      const summary = {
        total: vaccinationList.length,
        overdue: vaccinationList.filter(
          (item) => item.status === "Overdue"
        ).length,
        upcoming: vaccinationList.filter(
          (item) => item.status === "Upcoming"
        ).length,
        scheduled: vaccinationList.filter(
          (item) => item.status === "Scheduled"
        ).length,
        noDueDate: vaccinationList.filter(
          (item) => item.status === "No due date"
        ).length,
      };
  
      return res.status(200).json({
        success: true,
        summary,
        vaccinations: vaccinationList,
      });
  
    } catch (error) {
      console.error("Vaccination status error:", error);
  
      return res.status(500).json({
        success: false,
        message: "Server error while checking vaccination status",
      });
    }
  };

module.exports = {
    addVaccination,
    getMyVaccinations,
    getVaccinationById,
    updateVaccination,
    deleteVaccination,
    getVaccinationStatus
 };