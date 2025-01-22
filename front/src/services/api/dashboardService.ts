import { Role } from '@/types/types';
import api from './axiosConfig';
import { SetStateAction } from 'react';

type DashboardStats = {
  data: SetStateAction<{ totalUsers: number; totalRoles: number; usersByRole: never[]; }>;
  totalUsers: number;
  totalRoles: number;
  activeUsers: number;
  newUsersThisMonth: number;
}

type UsersByRole = {
  role: Role;
  count: number;
}

type Activity = {
  id: number;
  user_id: number;
  action: string;
  description: string;
  created_at: string;
  user?: {
    name: string;
    email: string;
  };
}

class DashboardService {
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await api.get<DashboardStats>('/api/dashboard/stats');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async getUsersByRole(): Promise<UsersByRole[]> {
    try {
      const response = await api.get<UsersByRole[]>('/dashboard/users-by-role');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async getRecentActivities(): Promise<Activity[]> {
    try {
      const response = await api.get<Activity[]>('/dashboard/recent-activities');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }
}

export default new DashboardService();