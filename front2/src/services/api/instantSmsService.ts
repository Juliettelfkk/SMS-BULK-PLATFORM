import { get } from 'lodash';
import api from './axiosConfig';
import { FilterCondition } from '@/components/Filtration';
import { Contact, ContactGroup } from '@/types/types';

interface PaginatedResponse<T> {
  data : T[];
  pagination : {
    current_page : number;
    last_page : number;
    total : number;
  }
}

export interface InstantSMS {
  id?: number;
  message: string;
  status?: string;
  total_recipients?: number;
  completed_recipients?: number;
  failed_recipients?: number;
  user_id?: number;
  sent_at?: string;
  groups?: ContactGroup[];
  contacts?: Contact[];
}


export const InstantSMSt = {

  async getInstant (
    current_page : number,
    searchTerm : number,
    filters : FilterCondition[]
  ): Promise<PaginatedResponse<InstantSMS>> {
    try {
      const response = await api.get('/api/instant-sms', {
        params: {
          page: current_page,
          search: searchTerm,
          per_page: 10,
          filters: filters,
        },
      });
      return response.data;
    } catch (error : any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch Instant SMS');
    }
  }

}



