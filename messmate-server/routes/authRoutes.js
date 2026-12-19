// routes/authRoutes.js  ->  /api/auth

const router = require("express").Router();
const auth = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

// ---------- Public ----------
router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/forgot-password", auth.forgotPassword);

// ---------- Logged in ----------
router.get("/me", requireAuth, auth.getMe);
router.patch("/profile", requireAuth, auth.updateProfile);
router.patch("/password", requireAuth, auth.changePassword);

module.exports = router;
