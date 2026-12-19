// models/Meal.js
// One meal of one member on one day. Dates are saved as "YYYY-MM-DD" text.

const { Schema, model } = require("mongoose");

const MEAL_TYPES = ["breakfast", "lunch", "dinner"];

const mealSchema = new Schema({
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: String, required: true },
  type: { type: String, enum: MEAL_TYPES, required: true },
  status: { type: String, enum: ["full", "half", "none"], required: true },
  guest: { type: Number, default: 0, min: 0 }, // guest meals are charged to this member
  note: { type: String, default: "" },
});

// No duplicate meal for the same member, date and type
mealSchema.index({ mess: 1, user: 1, date: 1, type: 1 }, { unique: true });
// Makes "all meals of this month" fast
mealSchema.index({ mess: 1, date: 1 });

module.exports = model("Meal", mealSchema);
module.exports.MEAL_TYPES = MEAL_TYPES;
