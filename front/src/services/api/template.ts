import { Template } from '@/types/templateType';
import api from './axiosConfig';
import { FilterCondition } from '@/components/Filtration';

interface PaginatedResponse{
  data : Template[];
  pagination : {
    current_page : number;
    last_page : number;
    total : number;
  }
}
export interface TemplateVariable {
  name: string;
  description: string;
  example: string;
  type: string;
}

export interface StandardVariablesResponse {
  data: TemplateVariable[];
  message: string;
}



export const templateApi = {
  getAll : async ({currentPage,searchTerm , filters}: {currentPage : number , searchTerm : string  , filters : FilterCondition[]}) : Promise<PaginatedResponse> => {
    
    try {
      const response = await api.get('/api/templates',{
        params: {
          page: currentPage,
          search: searchTerm,
          per_page: 10,
          filters : filters

        },
      });
      return response.data;
  

    }catch (error : any) {
      console.error('Error fetching templates:', error);
 
      throw new Error(error.response?.data?.message || 'Failed to fetch templates');
    }
  } ,

  getById : async (id : number) : Promise<Template> => {
    try {
      const response = await api.get(`/api/templates/${id}`);
      return response.data;
    }catch (error : any) {
      throw error.response.data.message || 'Failed to fetch template';
    }
  } ,

  getStandardVariables: async (): Promise<StandardVariablesResponse> => {
    try {
      const response = await api.get('/api/templates/variables/standard');
      console.log(response.data);
      console.log(response);

      return response.data;
    } catch (error: any) {
      // console.error('Error fetching standard variables:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch standard variables');
    }
  },


  create : async ( template : Template ) : Promise<Template> => {
    try {
      delete template.variables;
      const response = await api.post('/api/templates', template);
          return response.data;
    
    }catch (error : any) {
      console.log(error.response.data.message);
      throw error.response.data.message || 'Failed to create template';
    }
  },

  update : async ( id : number , template : Template ) : Promise<Template> => {
    try {
      const response = await api.put(`/api/templates/${id}`, template);
      console.log("updated" + template);
      return response.data.data;
    }catch (error : any) {
      throw error.response.data.message || 'Failed to update template';
    }
  } ,

  delete : async ( id : number ) : Promise<void> => {
    try {
      const response = await api.delete(`/api/templates/${id}`);
      return response.data.data; ;
    }catch (error : any) {
      throw error.response.data.message || 'Failed to delete template';
    }
  }



}
