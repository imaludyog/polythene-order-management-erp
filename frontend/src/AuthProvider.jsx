import React, { createContext, useEffect, useState } from "react";
import api from "./services/api";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // ✅ ADD THIS FUNCTION - Get token from localStorage
  const getToken = () => {
    return localStorage.getItem("token");
  };

  useEffect(() => {
    const token = getToken();
    if (token) {
      api.get("/user")
        .then((res) => setUser(res.data))
        .catch(() => {
          localStorage.removeItem("token");
          setUser(null);
        })
        .finally(() => setLoadingUser(false));
    } else {
      setLoadingUser(false);
    }
  }, []);

  async function login(email, password) {
    const res = await api.post("/login", { email, password });
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    return res.data;
  }

  async function register(payload) {
    const res = await api.post("/register", payload);
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    return res.data;
  }

  async function logout() {
    try {
      await api.post("/logout");
    } catch (e) {
      // ignore
    }
    localStorage.removeItem("token");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      loadingUser, 
      login, 
      register, 
      logout,
      getToken // ✅ ADD THIS TO THE PROVIDER
    }}>
      {children}
    </AuthContext.Provider>
  );
}