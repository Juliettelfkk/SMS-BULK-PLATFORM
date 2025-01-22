import { Role, User } from '@/types/types';
import api from './axiosConfig';
import axios from 'axios';
import { FilterCondition } from '@/components/Filtration';

type UserResponse = {
  data: User[];
  roles: Role[];
  pagination: {
    total: number;
    last_page: number;
    current_page: number;
  }
}

class UserService {
  async getUsers(currentPage: number, searchTerm: string, filters: FilterCondition[]): Promise<UserResponse> {
    try {
      const response = await api.get<UserResponse>('/api/users', {
        params: {
          page: currentPage,
          search: searchTerm,
          filters: filters,
          per_page: 10,
        },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createUser(userData: User): Promise<User> {
    try {
      const response = await api.post<User>('/api/users', userData);
      return response.data;
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        // Specific validation error handling
        if (error.response?.status === 422) {
          const errors = error.response.data.errors;
          const errorMessages = {
            email: errors.email?.[0],
            name: errors.name?.[0],
            password: errors.password?.[0],
            role: errors.role_id?.[0],
          };
          
          // Create a more comprehensive error message
          const combinedErrorMessage = Object.values(errorMessages)
            .filter(Boolean)
            .join('; ');
  
          throw new Error(combinedErrorMessage || 'Validation failed');
        }
  
        // Handle other HTTP error responses
        if (error.response) {
          throw new Error(error.response.data.message || 'Server error occurred');
        }
  
        // Network or request setup errors
        if (error.request) {
          throw new Error('No response from server. Please check your connection.');
        }
      }
  
      // Fallback for any other unexpected errors
      throw new Error(error.message || "An unexpected error occurred");
    }
  }

  async updateUser(id: number, userData: User): Promise<User> {
    try {
      const response = await api.put<User>(`/api/users/${id}`, userData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteUser(id: number): Promise<void> {
    try {
      const response = await api.delete(`/api/users/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getRoles(): Promise<Role[]> {
    try {
      const response = await api.get<Role[]>('/api/roles');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): string {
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