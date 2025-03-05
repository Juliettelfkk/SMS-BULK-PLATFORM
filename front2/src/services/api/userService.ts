import { Role, User } from '@/types/types';
import api from './axiosConfig';
import axios, { AxiosError } from 'axios';
import { FilterCondition } from '@/components/Filtration';
import { ApiError, NetworkError, ValidationErrors } from '@/utils/apiErrors';


// Response types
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
  private handleAxiosError(error: unknown): never {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ValidationErrors>;
      
      if (axiosError.response) {
        const { data, status } = axiosError.response;
        
        // Handle validation errors
        if (data?.errors) {
          const errorMessages = Object.values(data.errors)
            .flat()
            .join(', ');
          throw new ApiError(errorMessages, status, data.errors);
        }
        
        // Handle other API errors
        throw new ApiError(
          data?.message || 'An error occurred',
          status
        );
      }
      
      // Handle network errors
      if (axiosError.request) {
        throw new NetworkError('No response received from server');
      }
    }
    
    // Handle unexpected errors
    throw new Error('An unexpected error occurred');
  }

  async getUsers(
    currentPage: number,
    searchTerm: string,
    filters: FilterCondition[]
  ): Promise<UserResponse> {
    try {
      const response = await api.get<UserResponse>('/api/users', {
        params: {
          page: currentPage,
          search: searchTerm,
          filters,
          per_page: 10,
        },
      });
     
      return response.data;
    } catch (error) {
      throw this.handleAxiosError(error);
    }
  }

  async createUser(userData: User): Promise<User> {
    try {
      const response = await api.post<User>('/api/users', userData);
      return response.data;
    } catch (error) {
      throw this.handleAxiosError(error);
    }
  }

  async updateUser(id: number, userData: User): Promise<User> {
    try {
      const response = await api.put<User>(`/api/users/${id}`, userData);
      return response.data;
    } catch (error) {
      throw this.handleAxiosError(error);
    }
  }

  async deleteUser(id: number): Promise<void> {
    try {
      await api.delete(`/api/users/${id}`);
    } catch (error) {
      throw this.handleAxiosError(error);
    }
  }

  async getRoles(): Promise<Role[]> {
    try {
      const response = await api.get<Role[]>('/api/roles');
      return response.data;
    } catch (error) {
      throw this.handleAxiosError(error);
    }
  }
}

export default new UserService();