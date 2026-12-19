// api/client.js
// The one Axios client used by every API function.
// It adds the login token to each request and handles an ended session.

import axios from "axios";

const TOKEN_KEY = "messmate_token";

// ---------- Token (kept in localStorage) ----------
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// ---------- Client ----------
const client = axios.create({ baseURL: import.meta.env.VITE_API_URL });

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AuthProvider sets this, so a 401 answer logs the user out
let onSessionEnd = () => {};
export const setOnSessionEnd = (handler) => { onSessionEnd = handler; };

client.interceptors.response.use(
  (response) => response.data, // API functions return the data directly
  (error) => {
    if (error.response?.status === 401) onSessionEnd();
    // Every error gets a message that can be shown to the user
    error.message = error.response?.data?.message || "Cannot reach the server. Is it running?";
    return Promise.reject(error);
  }
);

export default client;
