const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { getOwnerDashboard } = require("../controllers/dashboardController");

// Pet Owner Dashboard
router.get("/owner", protect, getOwnerDashboard);

module.exports = router;
