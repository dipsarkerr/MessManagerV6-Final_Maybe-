// utils/validate.js - checks used by the forms (the server checks everything again)
export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

// ---------- Password rules (the same rules as on the server) ----------
export const PASSWORD_RULES = [
  { text: "8 to 72 characters", test: (value) => value.length >= 8 && value.length <= 72 },
  { text: "At least one letter", test: (value) => /[A-Za-z]/.test(value) },
  { text: "At least one number", test: (value) => /[0-9]/.test(value) },
];

// Returns a message for the first broken rule, or ""
export function passwordProblem(value) {
  const broken = PASSWORD_RULES.find((rule) => !rule.test(value));
  return broken ? `Password needs: ${broken.text.toLowerCase()}.` : "";
}
