// services/scheduleService.js
// The bazar rotation, and cleaning up when a member leaves.

const { Schedule, Membership } = require("../models");

const DAYS_TO_PLAN = 14;

// ---------- Dates as text ----------

// addDays("2026-12-31", 1) -> "2027-01-01"
function addDays(dateText, days) {
  const date = new Date(`${dateText}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function today() {
  const now = new Date();
  const two = (number) => String(number).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

// ---------- Rotation (only logic, no database) ----------

// Plans a bazar day every second day for two weeks. Days that are already planned stay the same.
// The next person is always the one whose last bazar day is the longest ago.
// memberIds = ["id", ...]   planned = [{ member, date }]   result = [{ member, date }]
function planRotation(memberIds, planned, from) {
  const takenDates = new Set(planned.map((item) => item.date));
  const lastDay = Object.fromEntries(memberIds.map((id) => [id, ""])); // "" = never, so they go first
  planned.forEach((item) => {
    const id = String(item.member);
    if (id in lastDay && item.date > lastDay[id]) lastDay[id] = item.date;
  });

  const newDays = [];
  for (let i = 0; i < DAYS_TO_PLAN; i++) {
    const date = addDays(from, i);
    // Keep one free day between two bazar days
    if ([addDays(date, -1), date, addDays(date, 1)].some((day) => takenDates.has(day))) continue;
    const member = memberIds.reduce((best, id) => (lastDay[id] < lastDay[best] ? id : best));
    newDays.push({ member, date });
    takenDates.add(date);
    lastDay[member] = date;
  }
  return newDays;
}

// ---------- Database ----------

// Saves the new days and returns how many were added
async function autoAssign(messId, from, createdBy) {
  const [memberships, planned] = await Promise.all([
    Membership.find({ mess: messId }).sort("joinedAt").lean(),
    Schedule.find({ mess: messId }).lean(),
  ]);
  const newDays = planRotation(memberships.map((item) => String(item.user)), planned, from);
  await Schedule.insertMany(newDays.map((item) => ({ ...item, mess: messId, createdBy })));
  return newDays.length;
}

// A person who left cannot go to the bazar: their coming days become free again. Old days stay.
async function freeComingDays(messId, userId) {
  await Schedule.deleteMany({ mess: messId, member: userId, done: false, date: { $gte: today() } });
}

module.exports = { planRotation, autoAssign, freeComingDays };
