// api/memberApi.js - members of a mess
import client from "./client";

const url = (messId) => `/messes/${messId}/members`;

export const getMembers = (messId, month) => client.get(url(messId), { params: { month } });
export const addMember = (messId, data) => client.post(url(messId), data);
export const removeMember = (messId, userId) => client.delete(`${url(messId)}/${userId}`);
export const setMealOn = (messId, userId, mealOn) => client.patch(`${url(messId)}/${userId}/meal-on`, { mealOn });
export const getMemberHistory = (messId, userId, month) =>
  client.get(`${url(messId)}/${userId}/history`, { params: { month } });
