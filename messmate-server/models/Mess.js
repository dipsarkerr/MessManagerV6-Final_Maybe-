// models/Mess.js
// One mess (shared accommodation).

const { Schema, model } = require("mongoose");

const messSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    inviteCode: { type: String, default: null }, // null when revoked
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Codes are unique, but many messes may have no code (null)
messSchema.index(
  { inviteCode: 1 },
  { unique: true, partialFilterExpression: { inviteCode: { $type: "string" } } }
);

module.exports = model("Mess", messSchema);
