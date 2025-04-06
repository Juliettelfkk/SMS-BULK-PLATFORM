import { get } from 'lodash';
import api from './axiosConfig';
import { FilterCondition } from '@/components/Filtration';
import { Contact, ContactGroup } from '@/types/types';


export interface InstantSMS {
  id?: number;
  message: string;
  status?: string;
  total_recipients?: number;
  completed_recipients?: number;
  failed_recipients?: number;
  user_id?: number;
  created_by?: string;
  sent_at?: string;
  groups?: ContactGroup[];
  contacts?: Contact[];
}

export interface InstantSMSFormData {
  id?:number ;
  message: string;
  status?: string;
  user_id?: number;
  sent_at?: string;
  contact_ids?: number[];
  group_ids?: number[];
  contact_file?: File;
  contact_data?: {
    phone_number: string;
    full_name?: string;
    email?: string;
    address?: string;
    groups?: number[];
  };
}

export const InstantSmsService = {
  async getAll(
    currentPage: number,
    searchTerm: string,
    filters?: FilterCondition[]
  ): Promise<{ data: InstantSMS[]; pagination: any }> {
    try {
      const response = await api.get('/api/instant-sms', {
        params: {
          page: currentPage,
          search: searchTerm,
          per_page: 10,
          filters: filters,
        },
      });
      return {
        data: response.data.data,
        pagination: response.data.pagination,
      };
    } catch (error) {
      console.error('Error fetching instant SMS list:', error);
      throw error;
    }
  },

  async getById(id: number): Promise<InstantSMS> {
    try {
      const response = await api.get(`/api/instant-sms/${id}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error fetching instant SMS with ID ${id}:`, error);
      throw error;
    }
  },

  async create(formData: InstantSMSFormData): Promise<InstantSMS> {
    try {
      // Use FormData if file upload is included
      if (formData.contact_file) {
        const data = new FormData();
        
        // Add basic fields
        data.append('message', formData.message);
        data.append('status', formData.status || 'pending');
        
        if (formData.user_id) {
          data.append('user_id', formData.user_id.toString());
        }
        
        // Add contact IDs if provided
        if (formData.contact_ids && formData.contact_ids.length > 0) {
          formData.contact_ids.forEach((id, index) => {
            data.append(`contact_ids[${index}]`, id.toString());
          });
        }
        
        // Add group IDs if provided
        if (formData.group_ids && formData.group_ids.length > 0) {
          formData.group_ids.forEach((id, index) => {
            data.append(`group_ids[${index}]`, id.toString());
          });
        }
        
        // Add contact file
        data.append('contact_file', formData.contact_file);
        
        // Add contact data if provided
        if (formData.contact_data) {
          Object.entries(formData.contact_data).forEach(([key, value]) => {
            if (key === 'groups' && Array.isArray(value)) {
              value.forEach((groupId, index) => {
                data.append(`contact_data[groups][${index}]`, groupId.toString());
              });
            } else if (value !== undefined && value !== null) {
              data.append(`contact_data[${key}]`, value.toString());
            }
          });
        }
        
        const response = await api.post('/api/instant-sms', data, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        return response.data.data;
      } else {
        // Regular JSON request if no file upload
        const response = await api.post('/api/instant-sms', formData);
        return response.data.data;
      }
    } catch (error : any) {
      console.log('Error creating instant SMS:', error.response?.data?.message);
      throw new Error(error.response?.data?.message || "An unexpected error occurred.");
    }
  },

  async update(id: number, formData: InstantSMSFormData): Promise<InstantSMS> {
    try {
      // Use FormData if file upload is included
      if (formData.contact_file) {
        const data = new FormData();
        
        // Add basic fields
        data.append('message', formData.message);
        data.append('status', formData.status || 'pending');
        
        if (formData.user_id) {
          data.append('user_id', formData.user_id.toString());
        }
        
        // Add contact IDs if provided
        if (formData.contact_ids && formData.contact_ids.length > 0) {
          formData.contact_ids.forEach((contactId, index) => {
            data.append(`contact_ids[${index}]`, contactId.toString());
          });
        }
        
        // Add group IDs if provided
        if (formData.group_ids && formData.group_ids.length > 0) {
          formData.group_ids.forEach((groupId, index) => {
            data.append(`group_ids[${index}]`, groupId.toString());
          });
        }
        
        // Add contact file
        data.append('contact_file', formData.contact_file);
        
        // Add contact data if provided
        if (formData.contact_data) {
          Object.entries(formData.contact_data).forEach(([key, value]) => {
            if (key === 'groups' && Array.isArray(value)) {
              value.forEach((groupId, index) => {
                data.append(`contact_data[groups][${index}]`, groupId.toString());
              });
            } else if (value !== undefined && value !== null) {
              data.append(`contact_data[${key}]`, value.toString());
            }
          });
        }
        
        const response = await api.post(`/api/instant-sms/${id}?_method=PUT`, data, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        return response.data.data;
      } else {
        // Regular JSON request if no file upload
        const response = await api.put(`/api/instant-sms/${id}`, formData);
        return response.data.data;
      }
    } catch (error) {
      console.error(`Error updating instant SMS with ID ${id}:`, error);
      throw error;
    }
  },

  async delete(id: number): Promise<void> {
    try {
      await api.delete(`/api/instant-sms/${id}`);
    } catch (error) {
      console.error(`Error deleting instant SMS with ID ${id}:`, error);
      throw error;
    }
  },

  async getStats(): Promise<any> {
    try {
      const response = await api.get('/api/instant-sms/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching instant SMS stats:', error);
      throw error;
    }
  },

  async attachContactsAndGroups(
    id: number, 
    contactIds: number[] = [], 
    groupIds: number[] = []
  ): Promise<InstantSMS> {
    try {
      const response = await api.post(`/api/instant-sms/${id}/attach`, {
        contact_ids: contactIds,
        group_ids: groupIds
      });
      return response.data.data;
    } catch (error) {
      console.error(`Error attaching contacts/groups to SMS ${id}:`, error);
      throw error;
    }
  }
};