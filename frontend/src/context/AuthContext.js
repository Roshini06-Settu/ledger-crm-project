import React, { createContext, useContext, useState, useCallback } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(authService.getCurrentUser());

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password);
    setUser({ id: data.userId, fullName: data.fullName, email: data.email, role: data.role });
    return data;
  }, []);

  const register = useCallback(async (fullName, email, password) => {
    const data = await authService.register(fullName, email, password);
    setUser({ id: data.userId, fullName: data.fullName, email: data.email, role: data.role });
    return data;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
