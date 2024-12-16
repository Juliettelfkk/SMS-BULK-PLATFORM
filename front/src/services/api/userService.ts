import { User } from '@/types/types';
import api from './axiosConfig';
import axios from 'axios';

class UserService {
  async getUsers(currentPage: number, searchTerm: string) {
    try {
      const response = await api.get('/api/users', {
        params: {
          page: currentPage,
          search: searchTerm,
          per_page: 10,
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createUser(userData: User) {
    try {
      const response = await api.post('/api/users', userData);
      return response.data;
    } catch (error: any) {
      // Handle validation errors specifically
      if (axios.isAxiosError(error) && error.response && error.response.status === 422) {
        if (error.response?.status === 422) {
          const errors = error.response.data.errors;
          console.log(errors);

          const errorMessages = {
            email: errors.email?.[0],
            name: errors.name?.[0],
            password: errors.password?.[0],
            role: errors.role_id?.[0] ,
          };
          // Prioritize specific error messages

          const prioritizedErrorMessages = [
            errorMessages.email,
            errorMessages.password,
            errorMessages.name,
            errorMessages.role
          ].filter(Boolean);

          //throw the first first available error message
          throw new Error(prioritizedErrorMessages[0] || 'Validation failed');
          

        }
        if (error.response) {
          throw new Error(error.response.data.message || 'Server error occurred');
        } else if (error.request) {
          // The request was made but no response was received
          throw new Error('No response from server. Please check your connection.');
        }
      }

      // Fallback for any other unexpected errors

      throw new Error("An unexpected error occurred");
    }
  }

  async updateUser(id: number, userData: User) {
    try {
      const response = await api.put(`/api/users/${id}`, userData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteUser(id: number) {
    try {
      const response = await api.delete(`/api/users/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getRoles() {
    try {
      const response = await api.get('/api/roles');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  handleError(error: any) {
    // Provides more detailed error handling
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      return error.response.data.message || 'An error occurred';
    } else if (error.request) {
      // The request was made but no response was received
      return 'No response received from server';
    } else {
      // Something happened in setting up the request that triggered an Error
      return error.message || 'An unexpected error occurred';
    }
  }
}

export default new UserService();