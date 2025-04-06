// services/api/analyticsService.ts
import api from './axiosConfig';

class AnalyticsService {
  async getGeneralStats() {
    try {
      const response = await api.get('/api/analytics/stats');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async getCampaignPerformance(limit = 10) {
    try {
      const response = await api.get(`/api/analytics/campaign-performance?limit=${limit}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async getDeliveryByTime() {
    try {
      const response = await api.get('/api/analytics/delivery-by-time');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async getDeliveryByDay() {
    try {
      const response = await api.get('/api/analytics/delivery-by-day');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async getMonthlyActivity(months = 6) {
    try {
      const response = await api.get(`/api/analytics/monthly-activity?months=${months}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async generateCampaignReport(filters = {}) {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value as string);
      });
      
      const response = await api.get(`/api/analytics/reports/campaign?${queryParams.toString()}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async generateContactsReport(filters = {}) {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value as string);
      });
      
      const response = await api.get(`/api/analytics/reports/contacts?${queryParams.toString()}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async exportCampaignReport(filters = {}) {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value as string);
      });
      
      const response = await api.get(`/api/analytics/export/campaign?${queryParams.toString()}`, {
        responseType: 'blob'
      });
      
      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `campaign_report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return true;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async exportContactsReport(filters = {}) {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value as string);
      });
      
      const response = await api.get(`/api/analytics/export/contacts?${queryParams.toString()}`, {
        responseType: 'blob'
      });
      
      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `contacts_report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return true;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }
}

export default new AnalyticsService();