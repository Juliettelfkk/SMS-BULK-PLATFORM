import { FilterCondition } from '@/components/Filtration';
import api from './axiosConfig';
import { Contact } from '@/types/types';

interface ContactFile {
  id: number;
  name: string;
  original_filename: string;
  type: string;
  mime_type: string;
  size: number;
  total_contacts: number;
  imported_count: number;
  error_message: string | null;
  download_url: string;
  user_id: number;
  created_at: string;
}

interface Campagne {
  id?: number;
  name: string;
  description?: string;
  template_id?: number;
  type_id?: number;
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'failed';
  scheduled_at?: string;
  schedule_type?: 'date' | 'cron';
  cron_expression?: string;
  contacts?: number[] | Contact[];
  contact_groups?: number[];
  contact_files?: File[];
  created_by?: number;
  creator?: {
    id: number;
    name: string;
  };
  template?: {
    id: number;
    name: string;
    type: string;
    content: string;
    language: string;
  };
  type?: {
    id: number;
    name: string;
  };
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

  async getCampagneById(id: number): Promise<Campagne> {
    try {
      const response = await api.get(`/api/campagnes/${id}`);
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data || error;
    }
  }

  async createCampagne(campagneData: Campagne): Promise<Campagne> {
    try {
      // Check if we have files to upload
      if (campagneData.contact_files && campagneData.contact_files.length > 0) {
        return this.createCampagneWithFiles(campagneData);
      }
      
      const response = await api.post('/api/campagnes', campagneData);
      return response.data.data;
    } catch (error: any) {
      console.error('Error creating campagne:', error.response?.data?.message);
      throw new Error(error.response?.data?.message || "An unexpected error occurred.");
    }
  }
  
  async createCampagneWithFiles(campagneData: Campagne): Promise<Campagne> {
    try {
      const formData = new FormData();
      
      // Add all non-file data
      Object.entries(campagneData).forEach(([key, value]) => {
        if (key !== 'contact_files' && value !== undefined && value !== null) {
          // Handle arrays
          if (Array.isArray(value)) {
            // For contact_groups and contacts arrays
            if (key === 'contact_groups' || key === 'contacts') {
              value.forEach((id, index) => {
                formData.append(`${key}[${index}]`, String(id));
              });
            } else {
              formData.append(key, JSON.stringify(value));
            }
          } else {
            formData.append(key, String(value));
          }
        }
      });
      
      // Add each file only once by tracking filenames to prevent duplicates
      if (campagneData.contact_files) {
        // Use a Set to track filenames and avoid duplicate uploads
        const addedFiles = new Set<string>();
        
        campagneData.contact_files.forEach((file, index) => {
          if (!addedFiles.has(file.name)) {
            formData.append(`contact_files[${index}]`, file);
            addedFiles.add(file.name);
          }
        });
      }
      
      const response = await api.post('/api/campagnes', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response.data.data;
    } catch (error: any) {
      console.error('Error creating campagne with files:', error.response?.data?.message);
      throw new Error(error.response?.data?.message || "An unexpected error occurred.");
    }
  }

  async updateCampagne(id: number, campagneData: Campagne): Promise<Campagne> {
    try {
      // Check if we have files to upload
      if (campagneData.contact_files && campagneData.contact_files.length > 0) {
        return this.updateCampagneWithFiles(id, campagneData);
      }
      
      const response = await api.put(`/api/campagnes/${id}`, campagneData);
      return response.data.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }
  
  async updateCampagneWithFiles(id: number, campagneData: Campagne): Promise<Campagne> {
    try {
      const formData = new FormData();
      
      // Add method to handle PUT request with FormData
      formData.append('_method', 'PUT');
      
      // Add all non-file data
      Object.entries(campagneData).forEach(([key, value]) => {
        if (key !== 'contact_files' && value !== undefined && value !== null) {
          // Handle arrays
          if (Array.isArray(value)) {
            // For contact_groups and contacts arrays
            if (key === 'contact_groups' || key === 'contacts') {
              value.forEach((id, index) => {
                formData.append(`${key}[${index}]`, String(id));
              });
            } else {
              formData.append(key, JSON.stringify(value));
            }
          } else {
            formData.append(key, String(value));
          }
        }
      });
      
      // Add each file only once by tracking filenames to prevent duplicates
      if (campagneData.contact_files) {
        // Use a Set to track filenames and avoid duplicate uploads
        const addedFiles = new Set<string>();
        
        campagneData.contact_files.forEach((file, index) => {
          if (!addedFiles.has(file.name)) {
            formData.append(`contact_files[${index}]`, file);
            addedFiles.add(file.name);
          }
        });
      }
      
      const response = await api.post(`/api/campagnes/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response.data.data;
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
  
  async getContactFiles(id: number): Promise<ContactFile[]> {
    try {
      const response = await api.get(`/api/campagnes/${id}/files`);
      return response.data.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }
  
  async uploadContactFiles(id: number, files: File[]): Promise<void> {
    try {
      const formData = new FormData();
      
      // Use a Set to track filenames and avoid duplicate uploads
      const addedFiles = new Set<string>();
      
      files.forEach((file, index) => {
        if (!addedFiles.has(file.name)) {
          formData.append(`files[${index}]`, file);
          addedFiles.add(file.name);
        }
      });
      
      await api.post(`/api/campagnes/${id}/upload-contacts`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    } catch (error: any) {
      throw this.handleError(error);
    }
  }
  
  async downloadContactFile(url: string): Promise<void> {
    try {
      // Using browser's fetch API to handle binary file download
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // Get the blob from the response
      const blob = await response.blob();
      
      // Get the filename from the Content-Disposition header if available
      let filename = 'contacts.csv';
      const contentDisposition = response.headers.get('Content-Disposition');
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1];
        }
      }
      
      // Create a URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Create a temporary link element
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = filename;
      
      // Add the link to the DOM, click it, and remove it
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error: any) {
      throw this.handleError(error);
    }
  }
  
  async deleteContactFile(campaignId: number, fileId: number): Promise<void> {
    try {
      await api.delete(`/api/campagnes/${campaignId}/files/${fileId}`);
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