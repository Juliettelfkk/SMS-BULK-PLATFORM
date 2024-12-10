import { useState, useEffect } from 'react';
import dashboardService from '@/services/api/dashboardService';
import { useToast } from '@/hooks/use-toast';

export const useDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRoles: 0,
    usersByRole: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await dashboardService.getDashboardStats();
      setStats(response.data);
      
    } catch (error : any) {
      setError(error.message || 'Failed to load dashboard data');
      toast({
        id : "error",
        open : true  ,
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  return {
    stats,
    loading,
    error,
    refreshData: loadDashboardData
  };
};