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

  getBlacklistItem: async (blacklistId: number): Promise<Blacklist> => {
    try {
      const response = await api.get(`/api/blacklists/${blacklistId}`);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to get blacklist details';
    }
  },
  
  // New method to get blacklisted contacts for a campaign
  getBlacklistByCampaign: async (
    campaignId: number,
    currentPage: number = 1,
    searchTerm: string = ''
  ): Promise<PaginatedResponse> => {
    try {
      const response = await api.get(`/api/blacklists/campaign/${campaignId}`, {
        params: {
          page: currentPage,
          search: searchTerm,
          per_page: 10
        },
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch blacklisted contacts for campaign');
    }
  },
  
  // New method to get count of blacklisted contacts for a campaign
  getBlacklistCountByCampaign: async (campaignId: number): Promise<number> => {
    try {
      const response = await api.get(`/api/blacklists/campaign/${campaignId}/count`);
      return response.data.data.count;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch blacklisted contacts count');
    }
  },

  addToBlacklist: async (data: {
    phone_number: string;
    reason: string;
    block_all_campaigns?: boolean;
    campaign_ids?: number[];
  }): Promise<Blacklist> => {
    try {
      // Ensure block_all_campaigns is explicitly set
      if (data.block_all_campaigns === undefined) {
        data.block_all_campaigns = !data.campaign_ids || data.campaign_ids.length === 0;
      }

      // If block_all_campaigns is true, remove campaign_ids
      if (data.block_all_campaigns) {
        delete data.campaign_ids;
      }

      // Convert phone_number to phone as expected by the backend
      const apiData = {
        phone: data.phone_number,
        reason: data.reason,
        block_all_campaigns: data.block_all_campaigns,
        campaign_ids: data.campaign_ids
      };

      const response = await api.post('/api/blacklists', apiData);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to add to blacklist';
    }
  },

  updateBlacklist: async (
    blacklistId: number, 
    data: {
      phone_number?: string;
      reason?: string;
      block_all_campaigns?: boolean;
      campaign_ids?: number[];
    }
  ): Promise<Blacklist> => {
    try {
      // Ensure block_all_campaigns is explicitly set
      if (data.block_all_campaigns === undefined) {
        data.block_all_campaigns = !data.campaign_ids || data.campaign_ids.length === 0;
      }

      // If block_all_campaigns is true, remove campaign_ids
      if (data.block_all_campaigns) {
        delete data.campaign_ids;
      }

      // Convert phone_number to phone as expected by the backend
      const apiData = {
        phone: data.phone_number,
        reason: data.reason,
        block_all_campaigns: data.block_all_campaigns,
        campaign_ids: data.campaign_ids
      };

      const response = await api.put(`/api/blacklists/${blacklistId}`, apiData);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to update blacklist entry';
    }
  },

  removeFromBlacklist: async (blacklistId: number): Promise<void> => {
    try {
      await api.delete(`/api/blacklists/${blacklistId}`);
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to remove from blacklist';
    }
  }
};