
const express = require("express");

const router = express.Router();
const { rateLimit } = require("express-rate-limit");

const validateRequest = require("../middleware/validateRequest");

const {
  registerValidator,
  loginValidator,
} = require("../validators/authValidator");



const {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
  changePassword,
  logoutUser,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Limit repeated login attempts
const loginLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minutes
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Public routes
router.post(
  "/register",
  registerValidator,
  validateRequest,
  registerUser
);

router.post(
  "/login",
  loginLimiter,
  loginValidator,
  validateRequest,
  loginUser
);
router.post("/logout", logoutUser);

// Protected route
router.get("/me", protect, getCurrentUser);

router.put("/profile", protect, updateProfile);

router.patch("/change-password", protect, changePassword);

module.exports = router;
