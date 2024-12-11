import { User } from '@/types/types';
import api from './axiosConfig';

class UserService {
  async getUsers(currentPage : number) {
    try {
      console.log(`Fetching users for page: ${currentPage}`);
      const response = await api.get(`/api/users?page=${currentPage}`);
      console.log('API Response:', response.data);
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