import { FilterCondition } from '@/components/Filtration';
import api from './axiosConfig';
import {  Contact} from '@/types/types';
import { Campagne, ContactFile } from '@/types/campagne';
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
      console.log(response.data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }
  /**
   * Add these two methods to your CampagneService class
   */

  /**
   * Get campaign recipients with their delivery status
   */
  async getCampaignRecipients(id: number, status?: string): Promise<any> {
    try {
      const response = await api.get(`/api/campagnes/${id}/recipients`, {
        params: {
          status,
          per_page: 50
        }
      });
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Send a campaign immediately
   */
  async sendCampaign(id: number): Promise<any> {
    try {
      // This endpoint URL may need to be adjusted based on your actual backend implementation
      const response = await api.post(`/api/campagnes/${id}/send`);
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
  
  /**
   * Download a contact file by direct URL
   */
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
      const downloadUrl = window.URL.createObjectURL(blob);
      
      // Create a temporary link element
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = downloadUrl;
      a.download = filename;
      
      // Add the link to the DOM, click it, and remove it
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
    } catch (error: any) {
      throw this.handleError(error);
    }
  }
  
  async downloadContactFileById(campaignId: number, fileId: number): Promise<void> {
    try {
      // Use api.get to download the file
      const response = await api.get(`/api/campagnes/${campaignId}/files/${fileId}/download`, {
        responseType: 'blob' // Important for handling file downloads
      });
      
      // Create a blob URL and trigger download
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const downloadUrl = window.URL.createObjectURL(blob);
      
      // Extract filename with more robust parsing
      let filename = 'downloaded_file';
      const contentDisposition = response.headers['content-disposition'];
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].trim();
        }
      }
      
      // Create a temporary link element to trigger download
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = downloadUrl;
      a.download = filename;
      
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      window.URL.revokeObjectURL(downloadUrl);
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