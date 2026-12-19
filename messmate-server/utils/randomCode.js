// utils/randomCode.js
// Random codes for invitations and temporary passwords.
// Letters and numbers that look alike (O/0, I/1) are left out.

const crypto = require("crypto");

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomCode(length = 8) {
  let code = "";
  for (let i = 0; i < length; i++) code += LETTERS[crypto.randomInt(LETTERS.length)];
  return code;
}

module.exports = randomCode;
