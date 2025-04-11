// src/hooks/useAnalytics.ts
"use client";

import { useState, useEffect } from 'react';
import analyticsService from '@/services/api/analyticsService';
import { useToast } from '@/hooks/use-toast';

/**
 * Hook for getting dashboard statistics
 */
export const useDashboardStats = () => {
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalContacts: 0,
    totalUsers: 0,
    totalTemplates: 0,
    pendingSMS: 0,
    blacklistedContacts: 0,
    usersByRole: [],
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getDashboardStats();
      setStats(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load dashboard statistics');
      toast({
        title: "Error",
        description: "Failed to load dashboard statistics",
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

/**
 * Hook for getting general campaign statistics
 */
export const useCampaignStats = () => {
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    sentMessages: 0,
    deliveryRate: 0,
    campaignsByStatus: {},
    monthlyCampaigns: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getCampaignStats();
      setStats(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load campaign statistics');
      toast({
        title: "Error",
        description: "Failed to load campaign statistics",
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

/**
 * Hook for getting contact statistics
 */
export const useContactStats = () => {
  const [stats, setStats] = useState({
    totalContacts: 0,
    totalGroups: 0,
    contactsByGroups: [],
    newContactsThisMonth: 0,
    blacklistedContacts: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getContactStats();
      setStats(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load contact statistics');
      toast({
        title: "Error",
        description: "Failed to load contact statistics",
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

/**
 * Hook for getting template statistics
 */
// export const useTemplateStats = () => {
//   const [stats, setStats] = useState({
//     totalTemplates: 0,
//     templatesByType: {},
//     templateUsage: []
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const { toast } = useToast();

//   const loadStats = async () => {
//     try {
//       setLoading(true);
//       setError(null);
      
//       const response = await analyticsService.getTemplateStats();
//       setStats(response.data);
      
//     } catch (error: any) {
//       setError(error.message || 'Failed to load template statistics');
//       toast({
//         title: "Error",
//         description: "Failed to load template statistics",
//         variant: "destructive"
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadStats();
//   }, []);

//   return {
//     stats,
//     loading,
//     error,
//     refreshData: loadStats
//   };
// };

/**
 * Hook for getting campaign performance
 */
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

/**
 * Hook for getting delivery data by time and day
 */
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

/**
 * Hook for getting monthly activity data
 */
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

/**
 * Hook for getting user activity metrics
 */
export const useUserActivity = (days = 30) => {
  const [userActivity, setUserActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadUserActivity = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getUserActivity(days);
      setUserActivity(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load user activity data');
      toast({
        title: "Error",
        description: "Failed to load user activity data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserActivity();
  }, [days]);

  return {
    userActivity,
    loading,
    error,
    refreshData: loadUserActivity
  };
};

/**
 * Hook for getting contact growth metrics
 */
export const useContactGrowth = (months = 6) => {
  const [growth, setGrowth] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadGrowth = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getContactGrowth(months);
      setGrowth(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load contact growth data');
      toast({
        title: "Error",
        description: "Failed to load contact growth data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGrowth();
  }, [months]);

  return {
    growth,
    loading,
    error,
    refreshData: loadGrowth
  };
};

/**
 * Hook for getting campaign type performance
 */
export const useCampaignTypePerformance = () => {
  const [typePerformance, setTypePerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadTypePerformance = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getCampaignTypePerformance();
      setTypePerformance(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load campaign type performance');
      toast({
        title: "Error",
        description: "Failed to load campaign type performance",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTypePerformance();
  }, []);

  return {
    typePerformance,
    loading,
    error,
    refreshData: loadTypePerformance
  };
};

/**
 * Hook for getting template performance metrics
 */
export const useTemplatePerformance = () => {
  const [templatePerformance, setTemplatePerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const loadTemplatePerformance = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.getTemplatePerformance();
      setTemplatePerformance(response.data);
      
    } catch (error: any) {
      setError(error.message || 'Failed to load template performance');
      toast({
        title: "Error",
        description: "Failed to load template performance",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplatePerformance();
  }, []);

  return {
    templatePerformance,
    loading,
    error,
    refreshData: loadTemplatePerformance
  };
};

/**
 * Hook for report generation and export
 */
// Add this to useAnalytics.ts

/**
 * Hook for report generation and export
 */
export const useReportGenerator = () => {
  const [campaignReport, setCampaignReport] = useState([]);
  const [contactReport, setContactReport] = useState([]);
  const [messageReport, setMessageReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  /**
   * Generate campaign report
   */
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
        title: "Error",
        description: "Failed to generate campaign report",
        variant: "destructive"
      });
      return [];
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generate contact report
   */
  const generateContactReport = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.generateContactReport(filters);
      setContactReport(response.data);
      return response.data;
      
    } catch (error: any) {
      setError(error.message || 'Failed to generate contact report');
      toast({
        title: "Error",
        description: "Failed to generate contact report",
        variant: "destructive"
      });
      return [];
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generate message report
   */
  const generateMessageReport = async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await analyticsService.generateMessageReport(filters);
      setMessageReport(response.data);
      return response.data;
      
    } catch (error: any) {
      setError(error.message || 'Failed to generate message report');
      toast({
        title: "Error",
        description: "Failed to generate message report",
        variant: "destructive"
      });
      return [];
    } finally {
      setLoading(false);
    }
  };

  /**
   * Export campaign report
   */
  const exportCampaignReport = async (filters = {}, format = 'csv') => {
    try {
      setLoading(true);
      setError(null);
      
      await analyticsService.exportCampaignReport(filters, format);
      toast({
        title: "Success",
        description: `Campaign report exported successfully as ${format.toUpperCase()}`,
        variant: "default"
      });
      return true;
      
    } catch (error: any) {
      setError(error.message || 'Failed to export campaign report');
      toast({
        title: "Error",
        description: "Failed to export campaign report",
        variant: "destructive"
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Export contact report
   */
  const exportContactReport = async (filters = {}, format = 'csv') => {
    try {
      setLoading(true);
      setError(null);
      
      await analyticsService.exportContactReport(filters, format);
      toast({
        title: "Success",
        description: `Contact report exported successfully as ${format.toUpperCase()}`,
        variant: "default"
      });
      return true;
      
    } catch (error: any) {
      setError(error.message || 'Failed to export contact report');
      toast({
        title: "Error",
        description: "Failed to export contact report",
        variant: "destructive"
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Export message report
   */
  const exportMessageReport = async (filters = {}, format = 'csv') => {
    try {
      setLoading(true);
      setError(null);
      
      await analyticsService.exportMessageReport(filters, format);
      toast({
        title: "Success",
        description: `Message report exported successfully as ${format.toUpperCase()}`,
        variant: "default"
      });
      return true;
      
    } catch (error: any) {
      setError(error.message || 'Failed to export message report');
      toast({
        title: "Error",
        description: "Failed to export message report",
        variant: "destructive"
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle report generation based on active tab
   */
  const handleGenerateReport = async (activeTab, filters) => {
    switch (activeTab) {
      case 'campaign':
        return await generateCampaignReport(filters);
      case 'contact':
        return await generateContactReport(filters);
      case 'message':
        return await generateMessageReport(filters);
      default:
        return [];
    }
  };

  /**
   * Handle report export based on active tab
   */
  const handleExportReport = async (activeTab, filters, format) => {
    switch (activeTab) {
      case 'campaign':
        return await exportCampaignReport(filters, format);
      case 'message':
        return await exportMessageReport(filters, format);
      case 'contact':
        return await exportContactReport(filters, format);
      default:
        return false;
    }
  };

  return {
    campaignReport,
    contactReport,
    messageReport,
    loading,
    error,
    generateCampaignReport,
    generateContactReport,
    generateMessageReport,
    exportCampaignReport,
    exportContactReport,
    exportMessageReport,
    handleGenerateReport,
    handleExportReport
  };
};