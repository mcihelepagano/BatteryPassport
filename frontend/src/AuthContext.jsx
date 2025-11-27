import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("auth");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser({ username: parsed.username, role: parsed.role });
        setToken(parsed.token);
      } catch (_) {
        localStorage.removeItem("auth");
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const res = await fetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Login failed");
    }
    const data = await res.json();
    setUser({ username: data.username, role: data.role });
    setToken(data.token);
    localStorage.setItem(
      "auth",
      JSON.stringify({
        username: data.username,
        role: data.role,
        token: data.token
      })
    );
  };

  const logout = async () => {
    if (token) {
      await fetch("/auth/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }).catch(() => {});
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem("auth");
  };

  const value = { user, token, loading, login, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
