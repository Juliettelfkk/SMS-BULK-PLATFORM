import { FilterCondition } from '@/components/Filtration';
import api from './axiosConfig';
import { Contact } from '@/types/types';

interface Campagne {
  id?: number;
  name: string;
  description?: string;
  template_id?: number;
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'failed';
  scheduled_at?: string;
  contacts?: Contact[];
  contact_groups?: number[];
  created_by?: number;
}

interface CampagneResponse {
  data: Campagne[];
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

interface ApiError extends Error {
  message: string;
  status: number;
  details?: any;
}

class CampagneService {
  async getCampagnes(
    currentPage: number,
    searchTerm: string,
    filters?: FilterCondition[]
  ): Promise<CampagneResponse> {
    try {
      const response = await api.get('/api/campagnes', {
        params: {
          page: currentPage,
          search: searchTerm,
          per_page: 10,
          filters: filters,
        },
      });
      
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  async getCampagneById (id : number):Promise<Campagne>{
    try{
      const response = await api.get(`/api/campagnes/${id}`);
      return response.data.data ;
    }catch (error: any) {
      throw error.response?.data || error;
    }

  }

  async createCampagne(campagneData: Campagne): Promise<Campagne> {
    try {
      const response = await api.post('/api/campagnes', campagneData);
      return response.data;
    } catch (error: any) {
      console.error('Error creating campagne:', error.response?.data?.message);
      throw new Error(error.response?.data?.message || "An unexpected error occurred.");

    
    }
  }

  async updateCampagne(id: number, campagneData: Campagne): Promise<Campagne> {
    try {
      const response = await api.put(`/api/campagnes/${id}`, campagneData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  async deleteCampagne(id: number): Promise<void> {
    try {
      await api.delete(`/api/campagnes/${id}`);
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): ApiError {
    return {
      name: 'ApiError',
      message: error.response?.data?.message || error.message,
      status: error.response?.status || 500,
      details: error.response?.data?.details || null,
    };
  }
}

export default new CampagneService();