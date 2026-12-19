// api/authApi.js - account
import client from "./client";

export const register = (data) => client.post("/auth/register", data);
export const login = (data) => client.post("/auth/login", data);
export const forgotPassword = (email) => client.post("/auth/forgot-password", { email });
export const getMe = () => client.get("/auth/me");
export const updateProfile = (data) => client.patch("/auth/profile", data);
export const changePassword = (data) => client.patch("/auth/password", data);
