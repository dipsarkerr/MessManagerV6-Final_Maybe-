// models/Schedule.js
// One bazar day: which member goes to the bazar on that date.

const { Schema, model } = require("mongoose");

const scheduleSchema = new Schema({
  mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
  member: { type: Schema.Types.ObjectId, ref: "User", required: true },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  note: { type: String, default: "", trim: true },
  done: { type: Boolean, default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
});

// Only one person per day in a mess
scheduleSchema.index({ mess: 1, date: 1 }, { unique: true });

module.exports = model("Schedule", scheduleSchema);
