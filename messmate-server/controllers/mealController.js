// controllers/mealController.js
// Daily meal table (one whole day at a time) and the day-by-day history.

const { Meal, Membership, User } = require("../models");
const { MEAL_TYPES } = require("../models/Meal");
const httpError = require("../utils/httpError");
const { checkDate, checkMonth } = require("../utils/validate");
const { MEAL_UNITS, inMonth, emptyMealTotals, addMeal } = require("../services/monthCalc");

const UNITS_TO_STATUS = { 0: "none", 0.5: "half", 1: "full" };

// ---------- Read one day ----------

// One row per member: { userId, name, mealOn, breakfast, lunch, dinner, guest }
async function getDay(req, res) {
  const date = checkDate(req.query.date);
  const [memberships, meals] = await Promise.all([
    Membership.find({ mess: req.mess._id }).lean(),
    Meal.find({ mess: req.mess._id, date }).lean(),
  ]);

  // Current members, plus people who left but have a record on this day
  const mealOn = {};
  memberships.forEach((item) => { mealOn[item.user] = item.mealOn; });
  const userIds = new Set([...Object.keys(mealOn), ...meals.map((meal) => String(meal.user))]);
  const users = await User.find({ _id: { $in: [...userIds] } }).sort("name").lean();

  const rows = users.map((user) => {
    const userId = String(user._id);
    const isMember = userId in mealOn;
    const row = {
      userId, name: user.name, isMember, mealOn: isMember && mealOn[userId],
      breakfast: 0, lunch: 0, dinner: 0, guest: 0,
    };
    meals.filter((meal) => String(meal.user) === userId).forEach((meal) => {
      row[meal.type] = MEAL_UNITS[meal.status];
      row.guest += meal.guest;
    });
    return row;
  });
  res.json(rows);
}

// ---------- Save one day ("Add meal") ----------

// Checks one row of the table
function checkRow(row, allowedIds) {
  if (!row || !allowedIds.has(String(row.userId))) throw httpError(400, "A person in the table is not a member.");
  MEAL_TYPES.forEach((type) => {
    if (![0, 0.5, 1].includes(row[type])) throw httpError(400, "A meal must be 0, 0.5 or 1.");
  });
  if (!Number.isInteger(row.guest) || row.guest < 0) throw httpError(400, "Guest meals must be 0 or more.");
}

// Saves everyone's meals of one day in one request (bulk upsert)
async function saveDay(req, res) {
  const date = checkDate(req.body.date);
  const { rows } = req.body;
  if (!Array.isArray(rows) || rows.length === 0) throw httpError(400, "There are no meals to save.");

  const messId = req.mess._id;
  const memberIds = await Membership.distinct("user", { mess: messId });
  const recordIds = await Meal.distinct("user", { mess: messId, date });
  const allowedIds = new Set([...memberIds, ...recordIds].map(String));
  rows.forEach((row) => checkRow(row, allowedIds));

  const operations = [];
  rows.forEach((row) => {
    MEAL_TYPES.forEach((type) => {
      const guest = type === "dinner" ? row.guest : 0; // guests are kept on the dinner record
      operations.push({
        updateOne: {
          filter: { mess: messId, user: row.userId, date, type },
          update: { $set: { status: UNITS_TO_STATUS[row[type]], guest } },
          // A missing record already counts as 0, so a new one is added only when there is a meal
          upsert: row[type] > 0 || guest > 0,
        },
      });
    });
  });
  await Meal.bulkWrite(operations);
  res.json({ message: "Meals saved." });
}

// ---------- History: totals of every day in a month ----------

async function getHistory(req, res) {
  const meals = await Meal.find({ mess: req.mess._id, date: inMonth(checkMonth(req.query.month)) }).lean();
  const days = {};
  meals.forEach((meal) => {
    days[meal.date] = days[meal.date] || { date: meal.date, ...emptyMealTotals() };
    addMeal(days[meal.date], meal);
  });
  res.json(Object.values(days).sort((a, b) => b.date.localeCompare(a.date)));
}

module.exports = { getDay, saveDay, getHistory };
