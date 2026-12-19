// routes/notificationRoutes.js  ->  /api/notifications

const router = require("express").Router();
const notifications = require("../controllers/notificationController");
const { requireAuth } = require("../middleware/auth");

router.use(requireAuth);
router.get("/", notifications.getNotifications);
router.get("/unread-count", notifications.getUnreadCount);
router.patch("/read-all", notifications.markAllRead);
router.patch("/:id/read", notifications.markRead);
router.delete("/:id", notifications.deleteNotification);

module.exports = router;
