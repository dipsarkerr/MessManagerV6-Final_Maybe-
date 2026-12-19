// utils/validate.js
// Small input checks used by the controllers.

const httpError = require("./httpError");

// Always returns trimmed text. Objects and arrays become "" (stops unsafe MongoDB queries).
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// "2026-12" is a month
function isMonth(value) {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

// "2026-12-09" is a date, "2026-02-31" is not
function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// ---------- Checks that stop the request with a 400 error ----------

function checkMonth(value) {
  if (!isMonth(value)) throw httpError(400, "Select a valid month.");
  return value;
}

function checkDate(value) {
  if (!isDate(value)) throw httpError(400, "Select a valid date.");
  return value;
}

function checkAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) throw httpError(400, "Amount must be more than zero.");
  return amount;
}

function checkPassword(value) {
  if (typeof value !== "string" || value.length < 6) {
    throw httpError(400, "Password must be at least 6 characters.");
  }
  return value;
}

module.exports = { text, isEmail, isMonth, isDate, checkMonth, checkDate, checkAmount, checkPassword };
