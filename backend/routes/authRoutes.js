const express = require("express");

const router = express.Router();
const { signup, login, getMe, logout, sendVerificationOTP, verifyEmailOTP} = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");

// Signup route
router.post("/signup", signup);
//login route
router.post("/login", login);
//Protected route
router.get("/me", protect, getMe);
//Logout route
router.post("/logout", logout);
//sendVerificationOTP route
router.post("/send-otp", sendVerificationOTP);
//verifyEmailOTP
router.post("/verify-otp", verifyEmailOTP);
module.exports = router;