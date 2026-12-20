
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch latest user information
  const refreshUser = async () => {
    try {
      const response = await api.get("/auth/me");
      const updatedUser = response.data.user || null;

      setUser(updatedUser);

      return updatedUser;
    } catch (error) {
      setUser(null);
      throw error;
    }
  };

  // Check authentication when application starts
  useEffect(() => {
    const checkAuth = async () => {
      try {
        await refreshUser();
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Register
  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);
    setUser(response.data.user || null);

    return response.data;
  };

  // Login
  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    setUser(response.data.user || null);

    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    register,
    login,
    logout,
    refreshUser,
    isAuthenticated: Boolean(user),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
