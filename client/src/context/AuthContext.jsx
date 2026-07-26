import { createContext, useContext, useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { getMeApi, loginApi, registerApi, logoutApi, googleAuthApi } from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const res = await getMeApi();
      setUser(res.user);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (credentials) => {
    const res = await loginApi(credentials);
    setUser(res.user);
    toast.success(`Welcome back, ${res.user.name.split(" ")[0]}!`);
    return res.user;
  };

  const register = async (data) => {
    const res = await registerApi(data);
    setUser(res.user);
    toast.success(`Welcome to StudyNook, ${res.user.name.split(" ")[0]}!`);
    return res.user;
  };

  const loginWithGoogle = async (credential) => {
    const res = await googleAuthApi(credential);
    setUser(res.user);
    toast.success(`Welcome, ${res.user.name.split(" ")[0]}!`);
    return res.user;
  };

  const logout = async () => {
    await logoutApi();
    setUser(null);
    toast.success("Logged out successfully");
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, isAuthenticated: !!user, login, register, loginWithGoogle, logout, refetchUser: fetchMe }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
