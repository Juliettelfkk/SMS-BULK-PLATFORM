import { ContactGroup, Contact } from '@/types/types';
import { FilterCondition } from '@/components/Filtration';
import api from './axiosConfig';

interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

interface ContactsImportResponse {
  data: Contact[];
  message: string;
}

const contactService = {
  getContacts: async (
    currentPage: number,
    searchTerm: string,
    filters: FilterCondition[]
  ): Promise<PaginatedResponse<Contact>> => {   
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
      console.log(error.response?.data?.message || '  Failed to fetch contacts');

      throw new Error(error.response?.data?.message || 'Failed to fetch contacts');
    }
  },

  createContact: async (contact: Partial<Contact>): Promise<Contact> => {
    try {
      const response = await api.post('/api/contacts', {
        ...contact,
        groups: contact.groups?.map((group: { id: any; }) => group.id)
      });
      return response.data.data;
    } catch (error: any) {
      console.log(error.response?.data?.message || 'Failed to create contact');
      throw error.response?.data?.message || 'Failed to create contact';
    }
  },
  updateContact: async (id: number, contact: Partial<Contact>): Promise<Contact> => {
    try {
      const response = await api.put(`/api/contacts/${id}`, {
        ...contact,
        groups: contact.groups?.map((group: { id: any; }) => group.id)
      });
      return response.data.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to update contact';
    }
  },

  deleteContact: async (id: number): Promise<void> => {
    try {
      await api.delete(`/api/contacts/${id}`);
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to delete contact';
    }
  },

  importContactsFromCSV: async (file: File): Promise<Contact[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const csvText = event.target?.result as string;
        const lines = csvText.split('\n');
        const headers = lines[0].split(',');

        const contacts = lines.slice(1).map((line) => {
          const values = line.split(',');
          return {
            full_name: values[headers.indexOf('full_name')] || '',
            email: values[headers.indexOf('email')] || '',
            phone_number: values[headers.indexOf('phone_number')] || '',
            address: values[headers.indexOf('address')] || '',
          };
        });

        try {
          const response = await api.post('/api/contacts/import', { contacts });
          resolve(response.data.data);
        } catch (error: any) {
          reject(error.response?.data?.message || 'Failed to import contacts');
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
  },

  getContactGroups: async ({currentPage, searchTerm, filters}: {currentPage : number , searchTerm : string  , filters : FilterCondition[]})
  :Promise<PaginatedResponse<ContactGroup>> => {
  
    try {
      const response = await api.get('/api/contact-groups' , {
        params: {
          page: currentPage,
          search: searchTerm, 
          per_page: 10, 
          filters: filters}
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.message || 'Failed to fetch contact groups';
    }
  },
};

export default contactService;