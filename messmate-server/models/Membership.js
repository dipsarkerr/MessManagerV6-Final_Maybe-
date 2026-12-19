// models/Membership.js
// Connects a user to a mess and holds the user's role in that mess.

const { Schema, model } = require("mongoose");

const membershipSchema = new Schema({
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String, enum: ["manager", "member"], default: "member" },
  joinedAt: { type: Date, default: Date.now },
  mealOn: { type: Boolean, default: true },
});

// A user can be in a mess only once
membershipSchema.index({ mess: 1, user: 1 }, { unique: true });
// A mess can have only one manager (the database itself refuses a second one)
membershipSchema.index(
  { mess: 1 },
  { name: "one_manager_per_mess", unique: true, partialFilterExpression: { role: "manager" } }
);

module.exports = model("Membership", membershipSchema);
