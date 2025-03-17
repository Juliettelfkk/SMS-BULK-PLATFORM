import { useState, useEffect } from 'react';
import { useToast } from './use-toast';
import { Template } from '@/types/templateType';
import { templateApi } from '@/services/api/template';

export function useTemplates() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchTemplates = async () => {
    try {
      const response = await templateApi.getAll({ currentPage: 1, searchTerm: '', filters: [] });
      setTemplates(response.data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch templates",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  return { templates, loading, refetch: fetchTemplates };
}