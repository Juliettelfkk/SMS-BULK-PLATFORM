// services/api/analyticsService.ts
import api from './axiosConfig';

export interface MessageReportFilters {
  startDate?: string;
  endDate?: string;
  messageType?: string;
  group_id?: string;
}

class AnalyticsService {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats() {
    try {
      const response = await api.get('/api/analytics/dashboard-stats');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Get campaign statistics
   */
  async getCampaignStats() {
    try {
      const response = await api.get('/api/analytics/campaign-stats');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Get contact statistics
   */
  async getContactStats() {
    try {
      const response = await api.get('/api/analytics/contact-stats');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Get campaign performance data
   */
  async getCampaignPerformance(limit = 10) {
    try {
      const response = await api.get(`/api/analytics/campaign-performance?limit=${limit}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Get delivery timing by hour
   */
  async getDeliveryByTime() {
    try {
      const response = await api.get('/api/analytics/delivery-by-time');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Get delivery timing by day
   */
  async getDeliveryByDay() {
    try {
      const response = await api.get('/api/analytics/delivery-by-day');
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Get monthly activity
   */
  async getMonthlyActivity(months = 6) {
    try {
      const response = await api.get(`/api/analytics/monthly-activity?months=${months}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Generate campaign report
   */
  async generateCampaignReport(filters: any) {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value as string);
      });
      
      const response = await api.get(`/api/analytics/reports/campaign?${queryParams.toString()}`);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Generate contact report
   */
  async generateContactReport(filters: any) {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value as string);
      });
      
      const response = await api.get(`/api/analytics/reports/contact?${queryParams.toString()}`);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Generate message report - New endpoint
   */
  async generateMessageReport(filters: MessageReportFilters) {
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value as string);
      });
      
      const response = await api.get(`/api/analytics/generate-message-report?${queryParams.toString()}`);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Export campaign report
   */
  async exportCampaignReport(filters: any, format: string) {
    try {
      const formData = new FormData();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) formData.append(key, value as string);
      });
      
      const response = await api.post(`/api/analytics/export/campaign/${format}`, formData, {
        responseType: 'blob',
        headers: {
          'Accept': format === 'csv' ? 'text/csv' : 
                   format === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 
                   'application/pdf'
        }
      });
      
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Export contact report
   */
  async exportContactReport(filters: any, format: string) {
    try {
      const formData = new FormData();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) formData.append(key, value as string);
      });
      
      const response = await api.post(`/api/analytics/export/contact/${format}`, formData, {
        responseType: 'blob',
        headers: {
          'Accept': format === 'csv' ? 'text/csv' : 
                   format === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 
                   'application/pdf'
        }
      });
      
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  /**
   * Export message report - New endpoint
   */
  async exportMessageReport(filters: MessageReportFilters, format: string) {
    try {
      const formData = new FormData();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) formData.append(key, value as string);
      });
      
      const response = await api.post(`/api/analytics/export-message-report/${format}`, formData, {
        responseType: 'blob',
        headers: {
          'Accept': format === 'csv' ? 'text/csv' : 
                   format === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 
                   'application/pdf'
        }
      });
      
      return response.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }
}

export default new AnalyticsService();