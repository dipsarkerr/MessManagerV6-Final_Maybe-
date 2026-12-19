// providers/AuthProvider.jsx
// Keeps the logged-in user. The JWT from our own API is saved in localStorage (see api/client.js).

import { createContext, useEffect, useState } from "react";
import { getMe, login, register } from "../api/authApi";
import { getToken, removeToken, saveToken, setOnSessionEnd } from "../api/client";

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---------- Page refresh: use the saved token to get the user back ----------
  useEffect(() => {
    setOnSessionEnd(logOut);
    if (!getToken()) {
      setLoading(false);
      return;
    }
    getMe().then(setUser).catch(() => {}).finally(() => setLoading(false));
  }, []);

  // ---------- Sign in, sign up, log out ----------
  const signIn = async (email, password) => {
    const result = await login({ email, password });
    saveToken(result.token);
    setUser(result.user);
  };

  const signUp = async (name, email, password) => {
    const result = await register({ name, email, password });
    saveToken(result.token);
    setUser(result.user);
  };

  const logOut = () => {
    removeToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, signIn, signUp, logOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
