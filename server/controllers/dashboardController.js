
const Pet = require("../models/Pet");
const Vaccination = require("../models/Vaccination");
const Reminder = require("../models/Reminder");

// Pet Owner Dashboard
const getOwnerDashboard = async (req, res) => {
  try {
    // 1. Get all pets belonging to logged-in user
    const pets = await Pet.find({
      owner: req.user._id,
    }).sort({ createdAt: -1 });

    // 2. Get pet IDs
    const petIds = pets.map((pet) => pet._id);

    // 3. Get vaccinations and reminders
    const [vaccinations, reminders] = await Promise.all([
      Vaccination.find({
        pet: { $in: petIds },
      }).populate("pet", "name species"),

      Reminder.find({
        pet: { $in: petIds },
      }).populate("pet", "name species"),
    ]);

    // 4. Prepare date boundaries
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const next30Days = new Date(today);
    next30Days.setDate(today.getDate() + 30);

    const next7Days = new Date(today);
    next7Days.setDate(today.getDate() + 7);

    // 5. Vaccination statistics
    let overdueVaccinations = 0;
    let upcomingVaccinations = 0;
    let scheduledVaccinations = 0;
    let noDueDateVaccinations = 0;

    vaccinations.forEach((vaccination) => {
      if (!vaccination.nextDueDate) {
        noDueDateVaccinations++;
        return;
      }

      const dueDate = new Date(vaccination.nextDueDate);
      dueDate.setHours(0, 0, 0, 0);

      if (dueDate < today) {
        overdueVaccinations++;
      } else if (dueDate <= next30Days) {
        upcomingVaccinations++;
      } else {
        scheduledVaccinations++;
      }
    });

    // 6. Reminder statistics
    let completedReminders = 0;
    let overdueReminders = 0;
    let upcomingReminders = 0;
    let pendingReminders = 0;

    reminders.forEach((reminder) => {
      if (reminder.isCompleted) {
        completedReminders++;
        return;
      }

      const dueDate = new Date(reminder.dueDate);
      dueDate.setHours(0, 0, 0, 0);

      if (dueDate < today) {
        overdueReminders++;
      } else if (dueDate <= next7Days) {
        upcomingReminders++;
      } else {
        pendingReminders++;
      }
    });

    // 7. Get recent reminders
    const recentReminders = [...reminders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    // 8. Send dashboard response
    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",

      pets: {
        total: pets.length,
        recent: pets.slice(0, 5),
      },

      vaccinations: {
        total: vaccinations.length,
        overdue: overdueVaccinations,
        upcoming: upcomingVaccinations,
        scheduled: scheduledVaccinations,
        noDueDate: noDueDateVaccinations,
      },

      reminders: {
        total: reminders.length,
        completed: completedReminders,
        overdue: overdueReminders,
        upcoming: upcomingReminders,
        pending: pendingReminders,
        recent: recentReminders,
      },
    });

  } catch (error) {
    console.error("Owner dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard",
    });
  }
};

module.exports = { getOwnerDashboard };
