// controllers/notificationController.js
// A user's own notifications. Every query includes the user's id, so nobody can touch another user's.

const { Notification } = require("../models");
const httpError = require("../utils/httpError");

// Notifications saved before the rename still say "Bazar", so they are shown with the new name
function useNewName(value) {
  return value
    .replace(/^Bazar entry$/, "Meal Cost")
    .replace(/^New bazar transaction$/, "New meal cost")
    .replace(/^Bazar of ৳/, "Meal cost of ৳");
}

async function getNotifications(req, res) {
  const list = await Notification.find({ user: req.user._id }).sort("-createdAt").populate("mess", "name");
  res.json(
    list.map((item) => ({
      id: item._id, type: useNewName(item.type), title: useNewName(item.title), message: useNewName(item.message),
      messName: item.mess?.name || "", read: item.read, createdAt: item.createdAt,
    }))
  );
}

async function getUnreadCount(req, res) {
  res.json({ unread: await Notification.countDocuments({ user: req.user._id, read: false }) });
}

async function markAllRead(req, res) {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ message: "All notifications marked as read." });
}

async function markRead(req, res) {
  const note = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true });
  if (!note) throw httpError(404, "Notification not found.");
  res.json({ message: "Marked as read." });
}

async function deleteNotification(req, res) {
  const note = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!note) throw httpError(404, "Notification not found.");
  res.json({ message: "Notification deleted." });
}

module.exports = { getNotifications, getUnreadCount, markAllRead, markRead, deleteNotification };
