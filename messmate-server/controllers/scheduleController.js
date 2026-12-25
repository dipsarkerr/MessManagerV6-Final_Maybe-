// controllers/scheduleController.js
// Bazar schedule. Everyone can see it, only the manager can change it.

const { Schedule } = require("../models");
const httpError = require("../utils/httpError");
const { text, checkDate } = require("../utils/validate");
const { checkRecordUser } = require("../services/memberService");
const { autoAssign } = require("../services/scheduleService");
const { notifyUser, notifyAllMembers } = require("../services/notify");

// ---------- Helpers ----------

function readForm(body) {
  return { member: text(body.member), date: checkDate(body.date), note: text(body.note) };
}

async function findItem(req) {
  const item = await Schedule.findOne({ _id: req.params.id, mess: req.mess._id });
  if (!item) throw httpError(404, "Assignment not found.");
  return item;
}

// Only one person per day. "ownId" is the record that is being edited.
async function checkFreeDay(messId, date, ownId = null) {
  if (await Schedule.exists({ mess: messId, date, _id: { $ne: ownId } })) {
    throw httpError(409, "Someone is already assigned on this day.");
  }
}

async function tellMember(messId, form) {
  await notifyUser(form.member, messId, {
    type: "Bazar Schedule",
    title: "Your bazar day",
    message: `You are assigned to do the bazar on ${form.date}.`,
  });
}

// ---------- List (everyone) ----------

async function getSchedule(req, res) {
  const list = await Schedule.find({ mess: req.mess._id }).sort("date").populate("member", "name");
  res.json(
    list.map((item) => ({
      id: item._id,
      memberId: item.member?._id,
      memberName: item.member?.name || "Unknown",
      date: item.date,
      note: item.note,
      done: item.done,
    }))
  );
}

// ---------- Changes (manager) ----------

async function addSchedule(req, res) {
  const form = readForm(req.body);
  await checkRecordUser(req.mess._id, form.member);
  await checkFreeDay(req.mess._id, form.date);
  await Schedule.create({ ...form, mess: req.mess._id, createdBy: req.user._id });
  await tellMember(req.mess._id, form);
  res.status(201).json({ message: "Assignment added." });
}

async function updateSchedule(req, res) {
  const item = await findItem(req);
  const form = readForm(req.body);
  await checkRecordUser(req.mess._id, form.member, item.member);
  await checkFreeDay(req.mess._id, form.date, item._id);
  const isMoved = String(item.member) !== form.member || item.date !== form.date;
  await item.set(form).save();
  if (isMoved) await tellMember(req.mess._id, form);
  res.json({ message: "Assignment updated." });
}

async function setDone(req, res) {
  if (typeof req.body.done !== "boolean") throw httpError(400, "Choose done or not done.");
  const item = await findItem(req);
  item.done = req.body.done;
  await item.save();
  res.json({ message: item.done ? "Marked as done." : "Marked as not done." });
}

async function deleteSchedule(req, res) {
  const item = await findItem(req);
  await item.deleteOne();
  res.json({ message: "Assignment removed." });
}

// Fills the next two weeks, starting from the manager's date of today
async function autoSchedule(req, res) {
  const added = await autoAssign(req.mess._id, checkDate(req.body.from), req.user._id);
  if (added === 0) return res.json({ message: "The next 2 weeks are already planned." });
  await notifyAllMembers(req.mess._id, {
    type: "Bazar Schedule",
    title: "Bazar schedule updated",
    message: "The next 2 weeks are planned. Check your bazar days.",
  });
  res.status(201).json({ message: `${added} bazar ${added === 1 ? "day" : "days"} assigned.` });
}

module.exports = { getSchedule, addSchedule, updateSchedule, setDone, deleteSchedule, autoSchedule };
