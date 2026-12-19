// middleware/auth.js
// Permission checks that run before the controllers:
//   requireAuth       -> the user is logged in            (sets req.user)
//   requireMessMember -> the user belongs to this mess    (sets req.mess, req.membership, req.isManager)
//   requireManager    -> the user is the manager of it

const jwt = require("jsonwebtoken");
const { isValidObjectId } = require("mongoose");
const { User, Mess, Membership } = require("../models");
const httpError = require("../utils/httpError");

// ---------- Logged in? ----------
async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw httpError(401, "Please sign in first.");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw httpError(401, "Your session has ended. Please sign in again.");
  }

  const user = await User.findById(payload.id);
  if (!user) throw httpError(401, "This account no longer exists.");
  req.user = user;
  next();
}

// ---------- Member of this mess? ----------
async function requireMessMember(req, res, next) {
  const { messId } = req.params;
  const mess = isValidObjectId(messId) ? await Mess.findById(messId) : null;
  if (!mess) throw httpError(404, "Mess not found.");

  const membership = await Membership.findOne({ mess: mess._id, user: req.user._id });
  if (!membership) throw httpError(403, "You are not a member of this mess.");

  req.mess = mess;
  req.membership = membership;
  req.isManager = membership.role === "manager";
  next();
}

// ---------- Manager of this mess? ----------
function requireManager(req, res, next) {
  if (!req.isManager) throw httpError(403, "Only the manager can do this.");
  next();
}

module.exports = { requireAuth, requireMessMember, requireManager };
