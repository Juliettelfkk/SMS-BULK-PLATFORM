import { ContactGroup } from '@/types/types';
import { FilterCondition } from '@/components/Filtration';
import api from './axiosConfig';
import { get } from 'lodash';

interface PaginatedResponse {
  data: ContactGroup[];
  pagination: {
    current_page: number;
    last_page: number;
    total: number;
  }
}

export const contactGroupService = {
  getGroups: async (
    currentPage: number,
    searchTerm: string,
    filters: FilterCondition[]
  ): Promise<PaginatedResponse> => {
    try {
      const response = await api.get('/api/contact-groups', {
        params: {
          page: currentPage,
          search: searchTerm,
          per_page: 10,
          filters: filters
        },
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch contact groups');
    }
  },

  getGroupById: async (id: number): Promise<ContactGroup> => {
    try {
      const response = await api.get(`/api/contact-groups/${id}`);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to fetch contact group';
    }
  },

  createGroup: async (group: Partial<ContactGroup>): Promise<ContactGroup> => {
    try {
      const response = await api.post('/api/contact-groups', group);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to create contact group';
    }
  },

  updateGroup: async (id: number, group: Partial<ContactGroup>): Promise<ContactGroup> => {
    try {
      const response = await api.put(`/api/contact-groups/${id}`, group);
      console.log("Updated group:", group);
      console.log("Updated id:", id);
      console.log("Updated group:", response.data.data);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to update contact group';
    }
  },

  deleteGroup: async (id: number): Promise<void> => {
    try {
      const response = await api.delete(`/api/contact-groups/${id}`);
      console.log("d" + response.data.data);
      return response.data.data; 
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to delete contact group';
    }
  },

  addContactsToGroup: async (groupId: number, contactIds: number[]): Promise<ContactGroup> => {
    try {
      const response = await api.post(`/api/contact-groups/${groupId}/contacts/add`, {
        contacts: contactIds
      });
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to add contacts to group';
    }
  },

  removeContactsFromGroup: async (groupId: number, contactIds: number[]): Promise<ContactGroup> => {
    try {
      const response = await api.post(`/api/contact-groups/${groupId}/contacts/remove`, {
        contacts: contactIds
      });
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to remove contacts from group';
    }
  }
};