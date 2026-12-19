// models/JoinRequest.js
// A user asking to join a mess. The manager approves or rejects it.

const { Schema, model } = require("mongoose");

const joinRequestSchema = new Schema(
  {
    mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Only one PENDING request per user and mess (asking again after a rejection is allowed)
joinRequestSchema.index(
  { mess: 1, user: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } }
);

module.exports = model("JoinRequest", joinRequestSchema);
