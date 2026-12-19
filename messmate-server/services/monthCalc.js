// services/monthCalc.js
// The ONE place where meal units, meal rate, cost and balance are worked out.
//
//   Meal rate = total bazar / total meal units
//   Cost      = member's units x meal rate
//   Balance   = deposits + adjustments - cost

const { Meal, Bazar, Deposit, Adjustment, Membership, User } = require("../models");

const MEAL_UNITS = { full: 1, half: 0.5, none: 0 };

// ---------- Small helpers ----------

// Query part that finds every date of one month: "2026-12" matches "2026-12-09"
function inMonth(month) {
  return { $regex: `^${month}-` };
}

// Units of one meal record. Guest meals are charged to the host member.
function getMealUnits(meal) {
  return MEAL_UNITS[meal.status] + meal.guest;
}

function emptyMealTotals() {
  return { breakfast: 0, lunch: 0, dinner: 0, guest: 0, total: 0 };
}

// Adds one meal record to a totals object
function addMeal(totals, meal) {
  totals[meal.type] += MEAL_UNITS[meal.status];
  totals.guest += meal.guest;
  totals.total += getMealUnits(meal);
}

// ---------- The calculation (only maths, no database) ----------

// "people" is [{ userId, name, isMember }]. Returns the totals of the mess and one row per person.
function calculateFromRecords({ people, meals, bazar, deposits, adjustments }) {
  const rows = {};
  people.forEach((person) => {
    rows[person.userId] = { ...person, meals: emptyMealTotals(), deposits: 0, adjustments: 0 };
  });

  // Add up every record
  const mealDays = new Set();
  meals.forEach((meal) => {
    addMeal(rows[meal.user].meals, meal);
    if (getMealUnits(meal) > 0) mealDays.add(meal.date);
  });
  deposits.forEach((deposit) => { rows[deposit.user].deposits += deposit.amount; });
  adjustments.forEach((item) => { rows[item.user].adjustments += item.amount; });

  const list = Object.values(rows);
  const totalBazar = bazar.reduce((sum, item) => sum + item.amount, 0);
  const totalDeposits = list.reduce((sum, row) => sum + row.deposits, 0);
  const totalUnits = list.reduce((sum, row) => sum + row.meals.total, 0);
  const guestMeals = list.reduce((sum, row) => sum + row.meals.guest, 0);

  // No meals = no meal rate (never divide by zero)
  const mealRate = totalUnits > 0 ? totalBazar / totalUnits : null;

  list.forEach((row) => {
    row.units = row.meals.total;
    row.cost = mealRate === null ? null : row.units * mealRate;
    row.balance = mealRate === null ? null : row.deposits + row.adjustments - row.cost;
  });

  return {
    totalBazar,
    totalUnits,
    totalDeposits,
    mealRate,
    messBalance: totalDeposits - totalBazar,
    guestMeals,
    mealDays: mealDays.size, // days with at least one meal
    depositCount: deposits.length,
    depositorCount: list.filter((row) => row.deposits > 0).length,
    members: list,
  };
}

// ---------- Load one month and calculate it ----------

async function calculateMonth(messId, month) {
  const filter = { mess: messId, date: inMonth(month) };
  const [meals, bazar, deposits, adjustments, memberships] = await Promise.all([
    Meal.find(filter).lean(),
    Bazar.find(filter).lean(),
    Deposit.find(filter).lean(),
    Adjustment.find(filter).lean(),
    Membership.find({ mess: messId }).lean(),
  ]);

  // Current members, plus people who left but still have records in this month
  const memberIds = new Set(memberships.map((item) => String(item.user)));
  const allIds = new Set(memberIds);
  [...meals, ...deposits, ...adjustments].forEach((item) => allIds.add(String(item.user)));

  const users = await User.find({ _id: { $in: [...allIds] } }).sort("name").lean();
  const people = users.map((user) => ({
    userId: String(user._id),
    name: user.name,
    isMember: memberIds.has(String(user._id)),
  }));

  return calculateFromRecords({ people, meals, bazar, deposits, adjustments });
}

module.exports = {
  MEAL_UNITS, inMonth, getMealUnits, emptyMealTotals, addMeal, calculateFromRecords, calculateMonth,
};
