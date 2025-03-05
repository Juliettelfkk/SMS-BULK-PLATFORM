"use client";
import { useState, useEffect } from "react";
import authService from "@/services/api/authService";
import { User } from "@/types/types";

// Define the User type


export const useAuth = () => {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null); // Explicitly define user type

  useEffect(() => {
    // Set initial user state after component mounts
    setUser(authService.getUser());
    
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError("");

    try {
      const response = await authService.login(email, password);
      setUser(response.original.user); // response.user must conform to the User type
      return response;
    } catch (error: any) {
      if (error.message === "Network Error") {
        setError("Something went wrong, please try again later.");
      } else {
        setError(error.message || "An unknown error occurred.");
      }
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setUser(null);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isAuthenticated = (): boolean => {
    return authService.isAuthenticated();
  };

  return {
    user,
    login,
    logout,
    loading,
    error,
    setError,
    isAuthenticated,
  };
};
