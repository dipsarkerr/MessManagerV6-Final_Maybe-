// controllers/authController.js
// Register, login, profile and password.

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const httpError = require("../utils/httpError");
const { text, isEmail, checkPassword } = require("../utils/validate");

// ---------- Helpers ----------

function createToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// The user data that is safe to send to the browser
function userView(user) {
  return {
    id: user._id, name: user.name, email: user.email, phone: user.phone, bloodGroup: user.bloodGroup,
  };
}

// ---------- Register and login ----------

async function register(req, res) {
  const name = text(req.body.name);
  const email = text(req.body.email).toLowerCase();
  if (!name) throw httpError(400, "Enter your full name.");
  if (!isEmail(email)) throw httpError(400, "Enter a valid email address.");
  const password = checkPassword(req.body.password);
  if (await User.exists({ email })) throw httpError(409, "This email already has an account.");

  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: createToken(user), user: userView(user) });
}

async function login(req, res) {
  const email = text(req.body.email).toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) throw httpError(400, "Enter your email and password.");

  const user = await User.findOne({ email }).select("+passwordHash");
  const isCorrect = user && (await bcrypt.compare(password, user.passwordHash));
  if (!isCorrect) throw httpError(401, "Wrong email or password.");
  res.json({ token: createToken(user), user: userView(user) });
}

// Demo only: no email is sent. The answer is the same for every email,
// so nobody can find out which emails have an account.
async function forgotPassword(req, res) {
  if (!isEmail(text(req.body.email))) throw httpError(400, "Enter a valid email address.");
  res.json({ message: "Demo: a reset link would be sent to this email. No real email is sent." });
}

// ---------- Logged-in user ----------

async function getMe(req, res) {
  res.json(userView(req.user));
}

async function updateProfile(req, res) {
  const name = text(req.body.name);
  if (!name) throw httpError(400, "Enter your full name.");
  req.user.name = name;
  req.user.phone = text(req.body.phone);
  req.user.bloodGroup = text(req.body.bloodGroup);
  await req.user.save();
  res.json(userView(req.user));
}

async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select("+passwordHash");
  const isCorrect = await bcrypt.compare(String(req.body.currentPassword || ""), user.passwordHash);
  if (!isCorrect) throw httpError(400, "The current password is wrong.");
  user.passwordHash = await bcrypt.hash(checkPassword(req.body.newPassword), 10);
  await user.save();
  res.json({ message: "Password changed." });
}

module.exports = { register, login, forgotPassword, getMe, updateProfile, changePassword };
