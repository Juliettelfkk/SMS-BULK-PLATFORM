// hooks/useAnalytics.ts
import { useState, useEffect } from 'react';
import analyticsService from '@/services/api/analyticsService';
import { useToast } from '@/hooks/use-toast';

export const useGeneralStats = () => {
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalContacts: 0,
    totalSentMessages: 0,
    deliveryRate: 0,
    campaignsByStatus: {}
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getGeneralStats();
      setStats(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load statistics');
      toast({
        open: true,
        title: "Error",
        description: "Failed to load statistics",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return {
    stats,
    loading,
    error,
    refreshData: loadStats
  };
};

export const useCampaignPerformance = (limit = 10) => {
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadPerformance = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getCampaignPerformance(limit);
      setPerformance(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load campaign performance');
      toast({
        open: true,
        title: "Error",
        description: "Failed to load campaign performance",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPerformance();
  }, [limit]);

  return {
    performance,
    loading,
    error,
    refreshData: loadPerformance
  };
};

export const useDeliveryTiming = () => {
  const [byTime, setByTime] = useState({});
  const [byDay, setByDay] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [timeResponse, dayResponse] = await Promise.all([
        analyticsService.getDeliveryByTime(),
        analyticsService.getDeliveryByDay()
      ]);
      
      setByTime(timeResponse.data);
      setByDay(dayResponse.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load delivery timing data');
      toast({
        open: true,
        title: "Error",
        description: "Failed to load delivery timing data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return {
    byTime,
    byDay,
    loading,
    error,
    refreshData: loadData
  };
};

export const useMonthlyActivity = (months = 6) => {
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadActivity = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getMonthlyActivity(months);
      setActivity(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load monthly activity');
      toast({
        open: true,
        title: "Error",
        description: "Failed to load monthly activity",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivity();
  }, [months]);

  return {
    activity,
    loading,
    error,
    refreshData: loadActivity
  };
};

export const useReportGenerator = () => {
  const [campaignReport, setCampaignReport] = useState([]);
  const [contactsReport, setContactsReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const generateCampaignReport = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.generateCampaignReport(filters);
      setCampaignReport(response.data);
      return response.data;
      
    } catch (error: any) {
      setError(error.message || 'Failed to generate campaign report');
      toast({
        open: true,
        title: "Error",
        description: "Failed to generate campaign report",
        variant: "destructive"
      });
      return [];
    } finally {
      setLoading(false);
    }
  };

  const generateContactsReport = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.generateContactsReport(filters);
      setContactsReport(response.data);
      return response.data;
      
    } catch (error: any) {
      setError(error.message || 'Failed to generate contacts report');
      toast({
        open: true,
        title: "Error",
        description: "Failed to generate contacts report",
        variant: "destructive"
      });
      return [];
    } finally {
      setLoading(false);
    }
  };

  const exportCampaignReport = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      await analyticsService.exportCampaignReport(filters);
      toast({
        open: true,
        title: "Success",
        description: "Campaign report exported successfully",
        className: "bg-green-600 text-white"
      });
      
    } catch (error: any) {
      setError(error.message || 'Failed to export campaign report');
      toast({
        open: true,
        title: "Error",
        description: "Failed to export campaign report",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const exportContactsReport = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      await analyticsService.exportContactsReport(filters);
      toast({
        open: true,
        title: "Success",
        description: "Contacts report exported successfully",
        className: "bg-green-600 text-white"
      });
      
    } catch (error: any) {
      setError(error.message || 'Failed to export contacts report');
      toast({
        open: true,
        title: "Error",
        description: "Failed to export contacts report",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    campaignReport,
    contactsReport,
    loading,
    error,
    generateCampaignReport,
    generateContactsReport,
    exportCampaignReport,
    exportContactsReport
  };
};