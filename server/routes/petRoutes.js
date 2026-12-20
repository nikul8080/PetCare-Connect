const express = require("express");
const router = express.Router();

const {
  addPet,
  getMyPets,
  getPetById,
  updatePet,
  deletePet
} = require("../controllers/petController");

const { protect } = require("../middleware/authMiddleware");

// Add a new pet
router.post("/", protect, addPet);

// Get all pets of logged-in user
router.get("/", protect, getMyPets);

router.get("/:id", protect, getPetById);

router.put("/:id", protect, updatePet);

router.delete("/:id", protect, deletePet);

module.exports = router;