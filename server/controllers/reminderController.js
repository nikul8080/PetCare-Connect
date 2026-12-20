
const Reminder = require("../models/Reminder");
const Pet = require("../models/Pet");

// Add Reminder
const addReminder = async (req, res) => {
  try {
    const {
      pet,
      title,
      description,
      category,
      dueDate,
    } = req.body;

    // 1. Check required fields
    if (!pet || !title || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Pet, title and due date are required",
      });
    }

    // 2. Validate pet ID
    if (!/^[0-9a-fA-F]{24}$/.test(pet)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pet ID",
      });
    }

    // 3. Validate title
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Title must contain 1 to 100 characters",
      });
    }

    // 4. Validate description
    if (
      description !== undefined &&
      (typeof description !== "string" ||
        description.length > 500)
    ) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 500 characters",
      });
    }

    // 5. Validate category
    const allowedCategories = [
      "Feeding",
      "Medication",
      "Grooming",
      "Checkup",
      "Other",
    ];

    if (
      category !== undefined &&
      !allowedCategories.includes(category)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder category",
      });
    }

    // 6. Validate due date
    const parsedDueDate = new Date(dueDate);

    if (
      typeof dueDate !== "string" ||
      !dueDate.trim() ||
      Number.isNaN(parsedDueDate.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid due date",
      });
    }

    // 7. Check pet ownership
    const existingPet = await Pet.findOne({
      _id: pet,
      owner: req.user._id,
    });

    if (!existingPet) {
      return res.status(404).json({
        success: false,
        message: "Pet not found",
      });
    }

    // 8. Create reminder
    const reminder = await Reminder.create({
      pet,
      title: title.trim(),
      description: description?.trim() || "",
      category: category || "Other",
      dueDate: parsedDueDate,
      isCompleted: false,
      completedAt: null,
    });

    // 9. Return response
    return res.status(201).json({
      success: true,
      message: "Reminder created successfully",
      reminder,
    });

  } catch (error) {
    console.error("Add reminder error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating reminder",
    });
  }
};


// Get All My Reminders
const getMyReminders = async (req, res) => {
    try {
      // 1. Find all pets belonging to the logged-in user
      const pets = await Pet.find({
        owner: req.user._id,
      }).select("_id");
  
      // 2. Extract pet IDs
      const petIds = pets.map((pet) => pet._id);
  
      // 3. Find reminders belonging to those pets
      const reminders = await Reminder.find({
        pet: { $in: petIds },
      })
        .populate("pet", "name species breed")
        .sort({ dueDate: 1 });
  
      // 4. Return reminders
      return res.status(200).json({
        success: true,
        count: reminders.length,
        reminders,
      });
  
    } catch (error) {
      console.error("Get reminders error:", error);
  
      return res.status(500).json({
        success: false,
        message: "Server error while fetching reminders",
      });
    }
  };


// Get Single Reminder
const getReminderById = async (req, res) => {
    try {
      // 1. Find reminder and populate pet details
      const reminder = await Reminder.findById(
        req.params.id
      ).populate("pet", "owner name species breed");
  
      // 2. Check whether reminder exists
      if (!reminder || !reminder.pet) {
        return res.status(404).json({
          success: false,
          message: "Reminder not found",
        });
      }
  
      // 3. Verify pet ownership
      if (
        reminder.pet.owner.toString() !==
        req.user._id.toString()
      ) {
        return res.status(404).json({
          success: false,
          message: "Reminder not found",
        });
      }
  
      // 4. Return reminder details
      return res.status(200).json({
        success: true,
        reminder,
      });
  
    } catch (error) {
      console.error("Get reminder error:", error);
  
      // Handle invalid MongoDB ID
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid reminder ID",
        });
      }
  
      return res.status(500).json({
        success: false,
        message: "Server error while fetching reminder",
      });
    }
  };


// Update Reminder

const updateReminder = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "category",
      "dueDate",
    ];

    // Check reminder ID
    if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder ID",
      });
    }

    // Check whether an allowed field was provided
    const hasAllowedField = allowedFields.some((field) =>
      Object.prototype.hasOwnProperty.call(req.body, field)
    );

    if (!hasAllowedField) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
    }

    // Find reminder and check ownership
    const reminder = await Reminder.findById(
      req.params.id
    ).populate("pet", "owner");

    if (
      !reminder ||
      !reminder.pet ||
      reminder.pet.owner.toString() !== req.user._id.toString()
    ) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found",
      });
    }

    // Do not allow editing completed reminders
    if (reminder.isCompleted) {
      return res.status(400).json({
        success: false,
        message: "Completed reminders cannot be edited",
      });
    }

    const updates = {};

    // Validate title
    if (Object.prototype.hasOwnProperty.call(req.body, "title")) {
      if (
        typeof req.body.title !== "string" ||
        !req.body.title.trim() ||
        req.body.title.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Title must contain 1 to 100 characters",
        });
      }

      updates.title = req.body.title.trim();
    }

    // Validate description
    if (
      Object.prototype.hasOwnProperty.call(req.body, "description")
    ) {
      if (
        typeof req.body.description !== "string" ||
        req.body.description.trim().length > 500
      ) {
        return res.status(400).json({
          success: false,
          message: "Description cannot exceed 500 characters",
        });
      }

      updates.description = req.body.description.trim();
    }

    // Validate category
    if (Object.prototype.hasOwnProperty.call(req.body, "category")) {
      const allowedCategories = [
        "Feeding",
        "Medication",
        "Grooming",
        "Checkup",
        "Other",
      ];

      if (!allowedCategories.includes(req.body.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid reminder category",
        });
      }

      updates.category = req.body.category;
    }

    // Validate due date
    if (Object.prototype.hasOwnProperty.call(req.body, "dueDate")) {
      const parsedDueDate = new Date(req.body.dueDate);

      if (
        typeof req.body.dueDate !== "string" ||
        !req.body.dueDate.trim() ||
        Number.isNaN(parsedDueDate.getTime())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid due date",
        });
      }

      updates.dueDate = parsedDueDate;
    }

    // Get IDs of the logged-in user's pets
    const petIds = await Pet.find({
      owner: req.user._id,
    }).distinct("_id");

    // Update only a reminder belonging to the logged-in user
    const updatedReminder = await Reminder.findOneAndUpdate(
      {
        _id: req.params.id,
        pet: { $in: petIds },
        isCompleted: false,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate("pet", "name species breed");

    if (!updatedReminder) {
      return res.status(404).json({
        success: false,
        message: "Reminder not found or cannot be updated",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reminder updated successfully",
      reminder: updatedReminder,
    });

  } catch (error) {
    console.error("Update reminder error:", error);

    if (
      error.name === "CastError" ||
      error.name === "ValidationError"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder information",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while updating reminder",
    });
  }
};

  
  // Delete Reminder
const deleteReminder = async (req, res) => {
    try {
      // 1. Find reminder and get its pet's owner
      const reminder = await Reminder.findById(req.params.id)
        .populate("pet", "owner");
  
      // 2. Check whether reminder exists
      if (!reminder || !reminder.pet) {
        return res.status(404).json({
          success: false,
          message: "Reminder not found",
        });
      }
  
      // 3. Check reminder ownership
      if (reminder.pet.owner.toString() !== req.user._id.toString()) {
        return res.status(404).json({
          success: false,
          message: "Reminder not found",
        });
      }
  
      // 4. Delete reminder
      await reminder.deleteOne();
  
      // 5. Send response
      return res.status(200).json({
        success: true,
        message: "Reminder deleted successfully",
      });
  
    } catch (error) {
      console.error("Delete reminder error:", error);
  
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid reminder ID",
        });
      }
  
      return res.status(500).json({
        success: false,
        message: "Server error while deleting reminder",
      });
    }
  };

  // Mark Reminder as Completed
const completeReminder = async (req, res) => {
    try {
      // 1. Find reminder and check pet owner
      const reminder = await Reminder.findById(req.params.id)
        .populate("pet", "owner");
  
      // 2. Check whether reminder exists
      if (!reminder || !reminder.pet) {
        return res.status(404).json({
          success: false,
          message: "Reminder not found",
        });
      }
  
      // 3. Check ownership
      if (reminder.pet.owner.toString() !== req.user._id.toString()) {
        return res.status(404).json({
          success: false,
          message: "Reminder not found",
        });
      }
  
      // 4. Check whether already completed
      if (reminder.isCompleted) {
        return res.status(200).json({
          success: true,
          message: "Reminder is already completed",
          reminder,
        });
      }
  
      // 5. Update completion details
      reminder.isCompleted = true;
      reminder.completedAt = new Date();
  
      // 6. Save changes
      await reminder.save();
  
      // 7. Send response
      return res.status(200).json({
        success: true,
        message: "Reminder marked as completed",
        reminder,
      });
  
    } catch (error) {
      console.error("Complete reminder error:", error);
  
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid reminder ID",
        });
      }
  
      return res.status(500).json({
        success: false,
        message: "Server error while completing reminder",
      });
    }
  };

  // Get Reminder Status
const getReminderStatus = async (req, res) => {
    try {
      // 1. Find all pets owned by logged-in user
      const pets = await Pet.find({
        owner: req.user._id,
      }).select("_id");
  
      // 2. Get pet IDs
      const petIds = pets.map((pet) => pet._id);
  
      // 3. Find all reminders of user's pets
      const reminders = await Reminder.find({
        pet: { $in: petIds },
      }).populate("pet", "name species");
  
      // 4. Prepare date boundaries
      const now = new Date();
  
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
  
      const nextSevenDays = new Date(today);
      nextSevenDays.setDate(today.getDate() + 7);
  
      // 5. Create category arrays
      const completed = [];
      const overdue = [];
      const upcoming = [];
      const pending = [];
  
      // 6. Categorize reminders
      reminders.forEach((reminder) => {
        if (reminder.isCompleted) {
          completed.push(reminder);
          return;
        }
  
        if (!reminder.dueDate) {
          pending.push(reminder);
          return;
        }
  
        const dueDate = new Date(reminder.dueDate);
        dueDate.setHours(0, 0, 0, 0);
  
        if (dueDate < today) {
          overdue.push(reminder);
        } else if (dueDate <= nextSevenDays) {
          upcoming.push(reminder);
        } else {
          pending.push(reminder);
        }
      });
  
      // 7. Send response
      return res.status(200).json({
        success: true,
        total: reminders.length,
  
        counts: {
          completed: completed.length,
          overdue: overdue.length,
          upcoming: upcoming.length,
          pending: pending.length,
        },
  
        reminders: {
          completed,
          overdue,
          upcoming,
          pending,
        },
      });
  
    } catch (error) {
      console.error("Get reminder status error:", error);
  
      return res.status(500).json({
        success: false,
        message: "Server error while getting reminder status",
      });
    }
  };
  

module.exports = {
  addReminder,
  getMyReminders,
  getReminderById,
  updateReminder,
  deleteReminder,
  completeReminder,
  getReminderStatus,
};
