// utils/validate.js - checks used by the forms (the server checks everything again)
export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
