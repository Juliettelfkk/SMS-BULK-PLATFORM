import { Blacklist } from '@/types/types';
import { FilterCondition } from '@/components/Filtration';
import api from './axiosConfig';

interface PaginatedResponse {
  data: Blacklist[];
  pagination: {
    current_page: number;
    last_page: number;
    total: number;
  }
}

export const blacklistService = {
  getBlacklist: async (
    currentPage: number,
    searchTerm: string,
    filters: FilterCondition[]
  ): Promise<PaginatedResponse> => {
    try {
      const response = await api.get('/api/blacklists', {
        params: {
          page: currentPage,
          search: searchTerm,
          per_page: 10,
          filters: filters
        },
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch blacklist');
    }
  },

  addToBlacklist: async (data: {
    contact_id: number;
    campagne_id?: number;
    reason: string;
    block_all_campaigns: boolean;
  }): Promise<Blacklist> => {
    try {
      const response = await api.post('/api/blacklists', data);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to add contact to blacklist';
    }
  },

  removeFromBlacklist: async (contactId: number): Promise<void> => {
    try {
      await api.delete(`/api/blacklists/${contactId}`);
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to remove contact from blacklist';
    }
  }
};