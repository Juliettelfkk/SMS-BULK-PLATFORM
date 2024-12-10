import { useState, useEffect } from 'react';
import api from '@/services/api/axiosConfig';
import { toast } from '@/hooks/use-toast';

export const usePermissions = () => {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const response = await api.get('/api/permissions');
        setPermissions(response.data.data);
      } catch (error) {
        console.error('Failed to fetch permissions:', error);
        toast({
          id : "permission-error",
          open : true  ,
          description: "Failed to load permissions",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPermissions();
  }, []);

  return {
    permissions,
    loading
  };
};