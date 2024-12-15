import { RoleData } from '@/types/types';
import api from './axiosConfig';

class RolesService {
  async getRoles(currentPage: number, searchTerm: string) {
  try {
    const response = await api.get('/api/roles', {
      params: {
        page: currentPage,
        search: searchTerm,  // Ensure that 'search' is passed here, not 'searchTerm'
        per_page: 10,        // Ensure 'per_page' is also passed
      },
    });
    console.log("API Response:", response.data);
    return response.data;
  } catch (error) {
    throw this.handleError(error);
  }
}


  async createRole(roleData :RoleData) {
    console.log('Role data being sent:', roleData); // Log the role data

    try {
      const response = await api.post('/api/roles', roleData);
      return response.data;
    } catch (error ) {
      throw this.handleError(error);

    }
  }

  async updateRole(id : number, roleData : RoleData) {
    try {
      const response = await api.put(`/api/roles/${id}`, roleData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteRole(id : number) {
    try {
      const response = await api.delete(`/api/roles/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getPermissions() {
    try {
      const response = await api.get('/api/permissions');
      console.log('Permissions API Response:', response.data); 
      return response.data?.permissions || [];
    } catch (error) {
      console.error('Permissions API Error:', error);
      throw this.handleError(error);
    }
  }

  handleError(error : any) {
    return error.response?.data?.message || 'An error occurred';
  }
}

export default new RolesService();