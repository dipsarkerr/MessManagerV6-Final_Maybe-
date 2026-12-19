// api/depositApi.js - deposits and balance adjustments
import client from "./client";

const deposits = (messId) => `/messes/${messId}/deposits`;
const adjustments = (messId) => `/messes/${messId}/adjustments`;

// ---------- Deposits ----------
export const getDeposits = (messId, month) => client.get(deposits(messId), { params: { month } });
export const addDeposit = (messId, data) => client.post(deposits(messId), data);
export const updateDeposit = (messId, id, data) => client.patch(`${deposits(messId)}/${id}`, data);
export const deleteDeposit = (messId, id) => client.delete(`${deposits(messId)}/${id}`);

// ---------- Balance adjustments ----------
export const getAdjustments = (messId, month) => client.get(adjustments(messId), { params: { month } });
export const addAdjustment = (messId, data) => client.post(adjustments(messId), data);
export const updateAdjustment = (messId, id, data) => client.patch(`${adjustments(messId)}/${id}`, data);
export const deleteAdjustment = (messId, id) => client.delete(`${adjustments(messId)}/${id}`);
