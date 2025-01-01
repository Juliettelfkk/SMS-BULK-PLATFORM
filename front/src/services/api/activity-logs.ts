import { ActivityLog, ActivityLogResponse } from '@/types/activityLogs';
import api from './axiosConfig';

export async function getActivityLogs ( currentPage : number , searchTerm : string)  :  Promise<ActivityLogResponse> {
  try {
    const response = await api.get('/api/activity-logs' , {
      params: {
        page: currentPage,
        search: searchTerm,
        per_page: 10,
      },
    });
    const { data, pagination } = response.data;

    // Handle paginated data
    console.log('Activity Logs:', data);
    console.log('Pagination:', pagination);


    return { data, pagination };  } catch (error : any) {
    console.error('Error fetching activity logs:', error);

    throw error.response?.data || error;
  }

}