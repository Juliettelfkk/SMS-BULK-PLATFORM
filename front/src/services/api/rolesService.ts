import { RoleData, Role, Permission } from "@/types/types";
import api from "./axiosConfig";
import { FilterCondition } from "@/components/Filtration";

type RoleResponse = {
  data: Role[];
  permissions: Permission[];
  pagination: {
    total: number;
    last_page: number;
    current_page: number;
  };
};

class RolesService {
  async getRoles(
    currentPage: number,
    searchTerm: string,
    filters?: FilterCondition[]
  ): Promise<RoleResponse> {
    try {
      const response = await api.get<RoleResponse>("/api/roles", {
        params: {
          page: currentPage,
          search: searchTerm,
          per_page: 10,
          filters: filters,
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createRole(roleData: RoleData): Promise<Role> {
    console.log("Role data being sent:", roleData);

    try {
      const response = await api.post<Role>("/api/roles", roleData);
      return response.data;
    } catch (error : any ) {
      console.log("Error creating role:", error);
      throw this.handleError(error);
    }
  }

  async updateRole(id: number, roleData: RoleData): Promise<Role> {
    try {
      const response = await api.put<Role>(`/api/roles/${id}`, roleData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteRole(id: number): Promise<void> {
    try {
      const response = await api.delete(`/api/roles/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getPermissions(): Promise<Permission[]> {
    try {
      const response = await api.get<{ permissions: Permission[] }>(
        "/api/permissions"
      );
      console.log("Permissions API Response:", response.data);
      return response.data?.permissions || [];
    } catch (error) {
      console.error("Permissions API Error:", error);
      throw this.handleError(error);
    }
  }

  private handleError(error: any): {message : string , status : number ; details? : any} { {
    // return error.response?.data?.message || "An error occurred";
    return {
      message: error.response?.data?.message || error.message,
      status: error.response?.status || 500,
      details: error.response?.data?.details || null,
    };
  }
} 
}

export default new RolesService();
