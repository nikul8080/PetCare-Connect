const express = require("express");

const router = express.Router();

const {
  addVaccination,
  getMyVaccinations,
  getVaccinationById,
  updateVaccination,
  deleteVaccination,
  getVaccinationStatus
} = require("../controllers/vaccinationController");

const {
  protect
} = require("../middleware/authMiddleware");

// Add vaccination
router.post("/", protect, addVaccination);

// Get all user's vaccinations
router.get("/", protect, getMyVaccinations);

router.get("/status", protect, getVaccinationStatus);

router.get("/:id", protect, getVaccinationById);

router.put("/:id", protect, updateVaccination);

router.delete("/:id", protect, deleteVaccination);

module.exports = router;