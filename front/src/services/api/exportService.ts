import api from "./axiosConfig";
import Cookies from "js-cookie";
import { User } from "@/types/types";

type LoginResponse = {
  filename: string,
  
}

type ProfileResponse = {
  user: User;
}

class ExportService {

  

  async export(extension: string, entity: string): Promise<> {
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

}

export default new ExportService();