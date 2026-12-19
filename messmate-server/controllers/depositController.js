// controllers/depositController.js
// Deposits and balance adjustments. A member sees only their own records.

const { Deposit, Adjustment } = require("../models");
const { PAYMENT_METHODS } = require("../models/Deposit");
const httpError = require("../utils/httpError");
const { text, checkMonth, checkDate, checkAmount } = require("../utils/validate");
const { checkRecordUser } = require("../services/memberService");
const { inMonth } = require("../services/monthCalc");
const { notifyUser } = require("../services/notify");

// ---------- Helpers ----------

// The records this user may see in one month
function visibleInMonth(req) {
  const filter = { mess: req.mess._id, date: inMonth(checkMonth(req.query.month)) };
  if (!req.isManager) filter.user = req.user._id;
  return filter;
}

function money(amount) {
  return (amount < 0 ? "-" : "") + "৳" + Math.abs(amount).toLocaleString("en-BD");
}

function tellMember(req, userId, message) {
  return notifyUser(userId, req.mess._id, { type: "Deposit", title: "Deposit update", message });
}

// ---------- Deposits ----------

function readDepositForm(body) {
  if (!PAYMENT_METHODS.includes(body.method)) throw httpError(400, "Select a payment method.");
  return {
    user: text(body.userId),
    amount: checkAmount(body.amount),
    date: checkDate(body.date),
    method: body.method,
    reference: text(body.reference),
  };
}

async function getDeposits(req, res) {
  const list = await Deposit.find(visibleInMonth(req)).sort("-date -_id").populate("user", "name");
  res.json(
    list.map((item) => ({
      id: item._id, userId: item.user?._id, name: item.user?.name || "Unknown",
      amount: item.amount, date: item.date, method: item.method, reference: item.reference,
    }))
  );
}

async function addDeposit(req, res) {
  const form = readDepositForm(req.body);
  await checkRecordUser(req.mess._id, form.user);
  await Deposit.create({ ...form, mess: req.mess._id });
  await tellMember(req, form.user, `Your deposit of ${money(form.amount)} was recorded.`);
  res.status(201).json({ message: "Deposit added." });
}

async function updateDeposit(req, res) {
  const item = await Deposit.findOne({ _id: req.params.id, mess: req.mess._id });
  if (!item) throw httpError(404, "Deposit not found.");
  const form = readDepositForm(req.body);
  await checkRecordUser(req.mess._id, form.user, item.user);
  await item.set(form).save();
  await tellMember(req, form.user, `Your deposit was changed to ${money(form.amount)}.`);
  res.json({ message: "Deposit updated." });
}

async function deleteDeposit(req, res) {
  const item = await Deposit.findOneAndDelete({ _id: req.params.id, mess: req.mess._id });
  if (!item) throw httpError(404, "Deposit not found.");
  await tellMember(req, item.user, `Your deposit of ${money(item.amount)} was deleted.`);
  res.json({ message: "Deposit deleted." });
}

// ---------- Balance adjustments ----------

// The form sends a positive amount and a type: "add" (credit) or "subtract" (due)
function readAdjustmentForm(body) {
  const amount = checkAmount(body.amount);
  const reason = text(body.reason);
  if (!["add", "subtract"].includes(body.type)) throw httpError(400, "Choose add or subtract.");
  if (!reason) throw httpError(400, "Enter a reason.");
  return {
    user: text(body.userId),
    amount: body.type === "subtract" ? -amount : amount,
    date: checkDate(body.date),
    reason,
  };
}

async function getAdjustments(req, res) {
  const list = await Adjustment.find(visibleInMonth(req)).sort("-date -_id").populate("user", "name");
  res.json(
    list.map((item) => ({
      id: item._id, userId: item.user?._id, name: item.user?.name || "Unknown",
      amount: item.amount, date: item.date, reason: item.reason,
    }))
  );
}

async function addAdjustment(req, res) {
  const form = readAdjustmentForm(req.body);
  await checkRecordUser(req.mess._id, form.user);
  await Adjustment.create({ ...form, mess: req.mess._id });
  await tellMember(req, form.user, `Your balance was adjusted by ${money(form.amount)} (${form.reason}).`);
  res.status(201).json({ message: "Balance adjusted." });
}

async function updateAdjustment(req, res) {
  const item = await Adjustment.findOne({ _id: req.params.id, mess: req.mess._id });
  if (!item) throw httpError(404, "Adjustment not found.");
  const form = readAdjustmentForm(req.body);
  await checkRecordUser(req.mess._id, form.user, item.user);
  await item.set(form).save();
  await tellMember(req, form.user, `Your balance adjustment was changed to ${money(form.amount)} (${form.reason}).`);
  res.json({ message: "Adjustment updated." });
}

async function deleteAdjustment(req, res) {
  const item = await Adjustment.findOneAndDelete({ _id: req.params.id, mess: req.mess._id });
  if (!item) throw httpError(404, "Adjustment not found.");
  res.json({ message: "Adjustment deleted." });
}

module.exports = {
  getDeposits, addDeposit, updateDeposit, deleteDeposit,
  getAdjustments, addAdjustment, updateAdjustment, deleteAdjustment,
};
