import { FilterCondition } from '@/components/Filtration';
import api from './axiosConfig';
import { Contact } from '@/types/types';

interface ContactFile {
  id: number;
  name: string;
  original_filename: string;
  type: string;
  total_contacts: number;
  imported_count: number;
  status: 'processing' | 'completed' | 'failed' | 'parial';
  error_message?: string;
  user_id: number;
  created_at: string;
  updated_at: string;
}

interface ContactResponse {
  data: Contact[];
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

interface ContactFileResponse {
  data: ContactFile[];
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

class ContactService {
  // File operations
  async uploadContactFile(file: File, groups: number[] = []): Promise<ContactFile> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // For debugging
      console.log('File being uploaded:', {
        name: file.name, 
        type: file.type, 
        size: file.size
      });
      
      if (groups.length > 0) {
        groups.forEach(groupId => {
          formData.append('groups[]', groupId.toString());
        });
      }
      
      // Log the request details
      console.log('Request payload:', {
        url: '/api/contact/upload',
        method: 'POST',
        formData: 'FormData object (contents not directly loggable)',
        fileInfo: {
          name: file.name,
          type: file.type,
          size: file.size
        }
      });
      
      const response = await api.post('/api/contact/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data.data;
    } catch (error: any) {
      console.error('Upload error:', error);
      console.error('Error response:', error.response?.data);
      throw this.handleError(error);
    }
  }
  async downloadContactFile(fileId: number): Promise<void> {
    try {
      const response = await api.get(`/api/contact/download/${fileId}`, {
        responseType: 'blob',
      });
      
      // Create and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `contacts_${fileId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      throw this.handleError(error);
    }
  }
  
  async getContactFiles(
    currentPage: number = 1,
    searchTerm: string = '',
    filters?: FilterCondition[]
  ): Promise<ContactFileResponse> {
    try {
      const response = await api.get('/api/contact/files', {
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
  
  async getContactFile(id: number): Promise<ContactFile> {
    try {
      const response = await api.get(`/api/contact/files/${id}`);
      return response.data.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }
  
  async getContactsByFileId(
    fileId: number,
    currentPage: number = 1,
  ): Promise<ContactResponse> {
    try {
      const response = await api.get(`/api/contact/files/${fileId}/contacts`, {
        params: {
          page: currentPage,
          per_page: 10
        }
      });
      
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }
  
  // Contact operations
  async getContacts(
    currentPage: number,
    searchTerm: string,
    filters?: FilterCondition[]
  ): Promise<ContactResponse> {
    try {
      const response = await api.get('/api/contacts', {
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

  async getContactById(id: number): Promise<Contact> {
    try {
      const response = await api.get(`/api/contacts/${id}`);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async createContact(contactData: Contact): Promise<Contact> {
    try {
      const response = await api.post('/api/contacts', contactData);
      return response.data.data;
    } catch (error: any) {
      console.log(error.response?.data?.message);
      throw error.response?.data?.message || "An unexpected error occurred.";
    }
  }

  async updateContact(id: number, contactData: Contact): Promise<Contact> {
    try {
      const response = await api.put(`/api/contacts/${id}`, contactData);
      return response.data.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  async deleteContact(id: number): Promise<void> {
    try {
      await api.delete(`/api/contacts/${id}`);
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): string {
    const message = error.response?.data?.message || error.message || "An unexpected error occurred";
    console.log('API Error:', {
      status: error.response?.status || 500,
      message,
      details: error.response?.data?.details || null,
    });
    return message;
  }
}

export default new ContactService();