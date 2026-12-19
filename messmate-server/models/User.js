// models/User.js
// A person with a MessMate account. The role is NOT here: it is saved per mess in Membership.

const { Schema, model } = require("mongoose");

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false = never returned unless a query asks for it
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, default: "", trim: true },
    bloodGroup: { type: String, enum: ["", ...BLOOD_GROUPS], default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = model("User", userSchema);
module.exports.BLOOD_GROUPS = BLOOD_GROUPS;
