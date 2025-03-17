import { FilterCondition } from "@/components/Filtration";
import { CampagneType } from "@/types/types";
import api from "./axiosConfig";
import { update } from "lodash";
interface PaginatedResponse {
  data : CampagneType[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

export const TypeApi = {
  getTypes : async (
    currentPage: number,
    searchTerm: string,
    filters: FilterCondition[]
  ):Promise<PaginatedResponse> => {
    
  try {
      const response = await api.get('/api/types' , {
        params: {
          page: currentPage,
          search: searchTerm,
          per_page: 10,
          filters : filters
        },
      }); 
      return response.data;
    }catch (error : any) {
      console.error('Error fetching types:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch types');
    }
   
  } , 
  getTypeById : async (id : number) : Promise<CampagneType> => {
    try {
      const response = await api.get(`/api/types/${id}`);
      return response.data;
    }catch (error : any) {
      throw error.response.data.message || 'Failed to fetch type';
    }
  } ,

  create: async (type: CampagneType): Promise<{ message: string; data: CampagneType }> => {
    try {
      const response = await api.post('/api/types', type);
      return {
        message : response.data.message ,
        data : response.data.data
      }
    }catch (error : any) {
      console.log(error.response?.data?.message);
      throw error; 
    }
  },

  update : async ( id : number , type : CampagneType ) : Promise<CampagneType> => {
    try {
      const response = await api.put(`/api/types/${id}`, type);
      return response.data;
    }catch (error : any) {
      console.log(error.response?.data?.message);
      throw error; 
    }
  }
  , 
  delete : async ( id : number ) : Promise<void> => {
    try {
      await api.delete(`/api/types/${id}`);
    }catch (error : any) {
      console.log(error.response?.data?.message);
      throw error; 
    }
  }
}