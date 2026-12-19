// api/bazarApi.js - bazar costs
import client from "./client";

const url = (messId) => `/messes/${messId}/bazar`;

// filters = { month, date, purchaser }
export const getBazar = (messId, filters) => client.get(url(messId), { params: filters });
export const addBazar = (messId, data) => client.post(url(messId), data);
export const updateBazar = (messId, id, data) => client.patch(`${url(messId)}/${id}`, data);
export const deleteBazar = (messId, id) => client.delete(`${url(messId)}/${id}`);
