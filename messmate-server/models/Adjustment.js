// models/Adjustment.js
// A manual change of a member's balance. Positive = credit, negative = due.

const { Schema, model } = require("mongoose");

const adjustmentSchema = new Schema({
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  reason: { type: String, required: true, trim: true },
});

adjustmentSchema.index({ mess: 1, date: 1 });

module.exports = model("Adjustment", adjustmentSchema);
