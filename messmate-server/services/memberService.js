// services/memberService.js
// Finds members of a mess.

const { isValidObjectId } = require("mongoose");
const { Membership } = require("../models");
const httpError = require("../utils/httpError");

// The membership of a user in a mess, or null
async function findMember(messId, userId) {
  if (!isValidObjectId(userId)) return null;
  return Membership.findOne({ mess: messId, user: userId });
}

// A person can be an ordinary member of only ONE mess at a time.
// Messes they manage do not count, so a manager can have many messes.
async function isMemberElsewhere(messId, userId) {
  return Boolean(await Membership.exists({ user: userId, role: "member", mess: { $ne: messId } }));
}

// Used before saving bazar, deposits and adjustments: the chosen person must be in the mess.
// When editing, the person already on the record is allowed even if they left the mess.
async function checkRecordUser(messId, userId, currentUserId) {
  if (currentUserId && String(currentUserId) === String(userId)) return;
  if (!(await findMember(messId, userId))) throw httpError(400, "Select a member of this mess.");
}

module.exports = { findMember, isMemberElsewhere, checkRecordUser };
