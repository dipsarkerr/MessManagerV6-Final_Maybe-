// api/pollApi.js - weekend polls
import client from "./client";

const url = (messId) => `/messes/${messId}/polls`;

export const getPolls = (messId) => client.get(url(messId));
export const createPoll = (messId, data) => client.post(url(messId), data);
export const votePoll = (messId, id, optionIndex) => client.post(`${url(messId)}/${id}/vote`, { optionIndex });
export const publishPoll = (messId, id) => client.post(`${url(messId)}/${id}/publish`);
export const closePoll = (messId, id) => client.post(`${url(messId)}/${id}/close`);
export const deletePoll = (messId, id) => client.delete(`${url(messId)}/${id}`);
