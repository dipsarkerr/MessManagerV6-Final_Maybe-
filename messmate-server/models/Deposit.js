// models/Deposit.js
// Money a member paid to the mess.

const { Schema, model } = require("mongoose");

const PAYMENT_METHODS = ["Cash", "bKash", "Nagad", "Bank"];

const depositSchema = new Schema({
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true, min: 0 },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  method: { type: String, enum: PAYMENT_METHODS, required: true },
  reference: { type: String, default: "", trim: true },
});

depositSchema.index({ mess: 1, date: 1 });

module.exports = model("Deposit", depositSchema);
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
