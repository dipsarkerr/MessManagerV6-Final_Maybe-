// api/notificationApi.js - the user's own notifications
import client from "./client";

export const getNotifications = () => client.get("/notifications");
export const getUnreadCount = () => client.get("/notifications/unread-count");
export const markAllRead = () => client.patch("/notifications/read-all");
export const markRead = (id) => client.patch(`/notifications/${id}/read`);
export const deleteNotification = (id) => client.delete(`/notifications/${id}`);
