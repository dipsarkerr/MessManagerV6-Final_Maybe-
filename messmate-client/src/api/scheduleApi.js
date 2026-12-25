// api/scheduleApi.js - bazar schedule
import client from "./client";

const url = (messId) => `/messes/${messId}/schedule`;

export const getSchedule = (messId) => client.get(url(messId));
export const addSchedule = (messId, data) => client.post(url(messId), data);
export const updateSchedule = (messId, id, data) => client.patch(`${url(messId)}/${id}`, data);
export const setScheduleDone = (messId, id, done) => client.patch(`${url(messId)}/${id}/done`, { done });
export const deleteSchedule = (messId, id) => client.delete(`${url(messId)}/${id}`);
export const autoSchedule = (messId, from) => client.post(`${url(messId)}/auto`, { from });
