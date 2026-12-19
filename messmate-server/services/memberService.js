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

// Used before saving bazar, deposits and adjustments: the chosen person must be in the mess.
// When editing, the person already on the record is allowed even if they left the mess.
async function checkRecordUser(messId, userId, currentUserId) {
  if (currentUserId && String(currentUserId) === String(userId)) return;
  if (!(await findMember(messId, userId))) throw httpError(400, "Select a member of this mess.");
}

module.exports = { findMember, checkRecordUser };
