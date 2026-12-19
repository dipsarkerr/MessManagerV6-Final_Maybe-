// utils/format.js
// Shows money, numbers and dates in the same way on every page.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const two = (number) => String(number).padStart(2, "0");

// ---------- Money ----------

// 12500 -> "৳12,500"   52.5 -> "৳52.50"   -300 -> "-৳300"   null -> "Not available"
export function formatMoney(amount) {
  if (amount === null || amount === undefined) return "Not available";
  const rounded = Math.round(amount * 100) / 100;
  const text = Math.abs(rounded).toLocaleString("en-BD", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${rounded < 0 ? "-" : ""}৳${text}`;
}

// Red for a due, green for a credit
export function balanceClass(amount) {
  if (amount === null || amount === undefined) return "";
  return Math.round(amount * 100) < 0 ? "due" : "credit";
}

// ---------- Dates saved as text: "2026-12-09" and "2026-12" ----------

export function toDateText(date) {
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export const today = () => toDateText(new Date());
export const currentMonth = () => today().slice(0, 7);

// The date some days before or after
export function addDays(dateText, days) {
  const date = new Date(`${dateText}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toDateText(date);
}

// "2026-12-09" -> "09 Dec 2026"
export function formatDate(dateText) {
  const [year, month, day] = dateText.split("-");
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

// "2026-12" -> "Dec 2026"
export function formatMonth(monthText) {
  const [year, month] = monthText.split("-");
  return `${MONTHS[month - 1]} ${year}`;
}

// "2026-12-10" -> "Thu, 10 Dec"
export function formatDay(dateText) {
  const date = new Date(`${dateText}T00:00:00`);
  return `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

// ---------- Date-times from the server ----------

export const formatServerDate = (value) => formatDate(toDateText(new Date(value)));

// -> "09 Dec 2026, 8:05 PM"
export function formatDateTime(value) {
  const date = new Date(value);
  const hours = date.getHours();
  return `${formatServerDate(value)}, ${hours % 12 || 12}:${two(date.getMinutes())} ${hours >= 12 ? "PM" : "AM"}`;
}
