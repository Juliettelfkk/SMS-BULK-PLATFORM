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
    return { data, pagination };  

  } catch (error : any) {
    console.log('Error fetching activity logs:', error);

    throw error.response?.data || error;
  }

}
// export async function deleteActivityLog(id: number): Promise<void> {
//   try {
//     const response = await api.delete(`/api/activity-logs/${id}`);
//     console.log('Deleted Activity Log:', response.data);
//     return response.data;
//   } catch (error: any) {
//     console.log('Error deleting activity log:', error);
//     throw error.response?.data || error; 
//   }
// }

export async function getActivityLog(id: number): Promise<ActivityLog> {
  try {
    const response = await api.get(`/api/activity-logs/${id}`);
    console.log('Fetched Activity Log:', response.data.data);
    return response.data.data;
  }catch (error: any) {
    console.log('Error fetching activity log:', error);
    throw error.response?.data || error;
  }
}