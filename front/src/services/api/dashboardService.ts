import api from './axiosConfig';

class DashboardService {
  async getDashboardStats() {
    try {
      const response = await api.get('/api/dashboard/stats');
      // console.log('Dashboard Stats API Response:', response.data);

      return response.data;
      
    } catch (error : any) {
      throw error.response?.data || error;
    }
  }

  async getUsersByRole() {
    try {
      const response = await api.get('/dashboard/users-by-role');
      return response.data;
    } catch (error : any) {
      throw error.response?.data || error;
    }
  }

  async getRecentActivities() {
    try {
      const response = await api.get('/dashboard/recent-activities');
      return response.data;
    } catch (error : any) {
      throw error.response?.data || error;
    }
  }
}

export default new DashboardService();