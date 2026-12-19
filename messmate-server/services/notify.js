// services/notify.js
// Creates notifications for one user or for everyone in a mess.

const { Notification, Membership } = require("../models");

// note = { type, title, message }
async function notifyUser(userId, messId, note) {
  await Notification.create({ ...note, user: userId, mess: messId });
}

async function notifyAllMembers(messId, note) {
  const memberships = await Membership.find({ mess: messId }).lean();
  await Notification.insertMany(
    memberships.map((item) => ({ ...note, user: item.user, mess: messId }))
  );
}

module.exports = { notifyUser, notifyAllMembers };
