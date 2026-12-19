// controllers/bazarController.js
// Bazar costs. Everyone can see them, only the manager can change them.

const { isValidObjectId } = require("mongoose");
const { Bazar } = require("../models");
const httpError = require("../utils/httpError");
const { text, checkMonth, checkDate, checkAmount } = require("../utils/validate");
const { checkRecordUser } = require("../services/memberService");
const { inMonth } = require("../services/monthCalc");
const { notifyAllMembers } = require("../services/notify");

// Reads and checks the Add / Edit Cost form
function readForm(body) {
  return {
    purchaser: text(body.purchaser),
    date: checkDate(body.date),
    amount: checkAmount(body.amount),
    description: text(body.description),
    note: text(body.note),
  };
}

// ---------- List with filters ----------

async function getBazar(req, res) {
  const { month, date, purchaser } = req.query;
  // An exact date is used instead of the month
  const filter = { mess: req.mess._id, date: date ? checkDate(date) : inMonth(checkMonth(month)) };
  if (purchaser) {
    if (!isValidObjectId(purchaser)) throw httpError(400, "Select a valid purchaser.");
    filter.purchaser = purchaser;
  }
  const list = await Bazar.find(filter).sort("-date -_id").populate("purchaser", "name");
  res.json(
    list.map((item) => ({
      id: item._id,
      purchaserId: item.purchaser?._id,
      purchaserName: item.purchaser?.name || "Unknown",
      date: item.date,
      description: item.description,
      amount: item.amount,
      note: item.note,
    }))
  );
}

// ---------- Add, edit, delete (manager) ----------

async function addBazar(req, res) {
  const form = readForm(req.body);
  await checkRecordUser(req.mess._id, form.purchaser);
  await Bazar.create({ ...form, mess: req.mess._id, createdBy: req.user._id });
  await notifyAllMembers(req.mess._id, {
    type: "Bazar entry",
    title: "New bazar transaction",
    message: `Bazar of ৳${form.amount.toLocaleString("en-BD")} was added for ${form.date}.`,
  });
  res.status(201).json({ message: "Bazar cost added." });
}

async function updateBazar(req, res) {
  const item = await Bazar.findOne({ _id: req.params.id, mess: req.mess._id });
  if (!item) throw httpError(404, "Bazar cost not found.");
  const form = readForm(req.body);
  await checkRecordUser(req.mess._id, form.purchaser, item.purchaser);
  await item.set(form).save();
  res.json({ message: "Bazar cost updated." });
}

async function deleteBazar(req, res) {
  const item = await Bazar.findOneAndDelete({ _id: req.params.id, mess: req.mess._id });
  if (!item) throw httpError(404, "Bazar cost not found.");
  res.json({ message: "Bazar cost deleted." });
}

module.exports = { getBazar, addBazar, updateBazar, deleteBazar };
