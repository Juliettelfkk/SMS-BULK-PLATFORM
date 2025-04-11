// src/hooks/useTypes.ts
import { useState, useEffect } from 'react';
import { CampagneType } from '@/types/types';
import { TypeApi } from '@/services/api/CampagneType';

export const useTypes = () => {
  const [types, setTypes] = useState<CampagneType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const response = await TypeApi.getTypes(1, '', []);
        setTypes(response.data);
      } catch (error) {
        console.error('Error fetching types:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTypes();
  }, []);

  return { types, loading };
};