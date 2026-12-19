// api/mealApi.js - daily meals
import client from "./client";

const url = (messId) => `/messes/${messId}/meals`;

export const getMealDay = (messId, date) => client.get(`${url(messId)}/day`, { params: { date } });
export const saveMealDay = (messId, date, rows) => client.put(`${url(messId)}/day`, { date, rows });
export const getMealHistory = (messId, month) => client.get(`${url(messId)}/history`, { params: { month } });
