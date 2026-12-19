// models/Poll.js
// A weekend special meal poll with its options and votes.

const { Schema, model } = require("mongoose");

const pollSchema = new Schema(
  {
    mess: { type: Schema.Types.ObjectId, ref: "Mess", required: true },
    title: { type: String, required: true, trim: true },
    options: [{ _id: false, text: { type: String, required: true, trim: true } }],
    deadline: { type: Date, required: true },
    status: { type: String, enum: ["draft", "open", "closed"], default: "draft" },
    closedEarly: { type: Boolean, default: false }, // true when the manager closed it before the deadline
    votes: [
      {
        _id: false,
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        optionIndex: { type: Number, required: true },
      },
    ],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

pollSchema.index({ mess: 1, status: 1 });

module.exports = model("Poll", pollSchema);
