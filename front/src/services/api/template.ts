import { Template } from '@/types/templateType';
import api from './axiosConfig';



export const templateApi = {
  getAll : async () : Promise<Template[]> => {
    try {
      const response = await api.get('/api/templates');
      return response.data.data;
    }catch (error : any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch templates');
    }
  } ,

  getById : async (id : number) : Promise<Template> => {
    try {
      const response = await api.get(`/api/templates/${id}`);
      return response.data.data;
    }catch (error : any) {
      throw error.response?.data || error || 'Failed to fetch template';
    }
  } ,

  create : async ( template : Template ) : Promise<Template> => {
    try {
      
      console.log("create template", template);
      const response = await api.post('/api/templates', template);
      console.log("create template response", response.data);
      console.log("create template response", response);


      console.log("create template response", response.data.data);
      return response.data;
    
    }catch (error : any) {
      console.log(error);

      throw error.response?.data || error || 'Failed to create template';
    }
  },

  update : async ( id : number , template : Template ) : Promise<Template> => {
    try {
      const response = await api.put(`/api/templates/${id}`, template);
      return response.data.data;
    }catch (error : any) {
      throw error.response?.data || error || 'Failed to update template';
    }
  } ,

  delete : async ( id : number ) : Promise<void> => {
    try {
      const response = await api.delete(`/api/templates/${id}`);
      return response.data.data; ;
    }catch (error : any) {
      throw error.response?.data || error || 'Failed to delete template';
    }
  }



}
