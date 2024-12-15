import { User } from '@/types/types';
import api from './axiosConfig';

class UserService {
  async getUsers(currentPage: number, searchTerm: string) {
    try {
      const response = await api.get('/api/users', {
        params: {
          page: currentPage,
          search: searchTerm,  // Ensure that 'search' is passed here, not 'searchTerm'
          per_page: 10,        // Ensure 'per_page' is also passed
        },
      });
      console.log('API Response:', response.data , searchTerm);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createUser(userData : User ) {
    try {
      const response = await api.post('/api/users', userData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateUser(id : number, userData : User) {
    try {
      const response = await api.put(`/api/users/${id}`, userData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteUser(id : number) {
    try {
      const response = await api.delete(`/api/users/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Get available roles for user assignment
  async getRoles() {
    try {
      const response = await api.get('/api/roles');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  handleError(error : any) {
    return error.response?.data?.message || 'An error occurred';
  }
}

export default new UserService();