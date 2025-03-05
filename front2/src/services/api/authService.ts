import api from "./axiosConfig";
import Cookies from "js-cookie";
import { User } from "@/types/types";

type LoginResponse = {
  original: { 
    token: string;
    user: User;
    message?: string; 
  }
}

type ProfileResponse = {
  user: User;
}

class AuthService {
  setCookie(
    key: string,
    value: string,
    options: { expires?: number; path?: string; secure?: boolean; sameSite?: 'Strict' | 'Lax' | 'None' } = {}
  ): void {
    if (typeof window !== "undefined") {
      Cookies.set(key, value, { ...options, secure: true, sameSite: "Strict" });
    }
  }

  getCookie(key: string): string | null {
    if (typeof window !== "undefined") {
      return Cookies.get(key) || null;
    }
    return null;
  }

  removeCookie(key: string): void {
    if (typeof window !== "undefined") {
      Cookies.remove(key);
    }
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await api.post<LoginResponse>("/api/login", { email, password });
      console.log("Login response:", response.data.original.token);
      if (response.data.original.token) {
        const userJson = JSON.stringify(response.data.original.user);
        this.setCookie("token", response.data.original.token, { expires: 7 });
        this.setCookie("user", userJson, { expires: 7 });
      }

      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message || error;
    }
  }

  async logout(): Promise<boolean> {
    try {
      await api.post("/api/logout");
      this.removeCookie("token");
      this.removeCookie("user");
      return true;
    } catch (error: any) {
      throw error.response?.data || error.message || error;
    }
  }

  async getProfile(): Promise<ProfileResponse> {
    try {
      const response = await api.get<ProfileResponse>("/api/profile");
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error.message || error;
    }
  }

  getUser(): User | null {
    const userStr = this.getCookie("user");
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error("Error parsing user cookie:", error);
      return null;
    }
  }

  isAuthenticated(): boolean {
    return !!this.getCookie("token");
  }
}

export default new AuthService();