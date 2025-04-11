'use client';
import React, { useState, useEffect, useRef } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { 
  FileText, Users, BookTemplate, MessageSquare, 
  TrendingUp, Clock, Calendar, Download, Filter,
  BarChart2, PieChart as PieChartIcon, Activity, Loader2,
  Check, X, FileSpreadsheet, File, FileJson, AlertTriangle, Info
} from 'lucide-react';
import { saveAs } from 'file-saver';
import analyticsService, { MessageReportFilters } from '@/services/api/analyticsService';

// UI Components
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(), 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed bottom-4 right-4 p-4 rounded-md shadow-lg max-w-sm z-50 flex items-center space-x-3 ${
      type === 'success' ? 'bg-green-50 border border-green-200' :
      type === 'error' ? 'bg-red-50 border border-red-200' :
      type === 'info' ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50 border border-gray-200'
    }`}>
      {type === 'success' && <Check className="h-5 w-5 text-green-500" />}
      {type === 'error' && <X className="h-5 w-5 text-red-500" />}
      {type === 'info' && <Info className="h-5 w-5 text-blue-500" />}
      {type === 'warning' && <AlertTriangle className="h-5 w-5 text-yellow-500" />}
      <div className={`text-sm font-medium ${
        type === 'success' ? 'text-green-800' :
        type === 'error' ? 'text-red-800' :
        type === 'info' ? 'text-blue-800' : 'text-gray-800'
      }`}>
        {message}
      </div>
      <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children, className = "" }) => (
  <div className={`px-6 py-5 border-b border-gray-200 ${className}`}>
    {children}
  </div>
);

const CardTitle = ({ children, className = "" }) => (
  <h3 className={`text-lg font-semibold text-gray-800 ${className}`}>{children}</h3>
);

const CardDescription = ({ children, className = "" }) => (
  <p className={`mt-1 text-sm text-gray-500 ${className}`}>{children}</p>
);

const CardContent = ({ children, className = "" }) => (
  <div className={`p-6 ${className}`}>{children}</div>
);

const StatCard = ({ title, value, icon, description, trend, trendValue, color = "blue" }) => {
  const Icon = icon;
  
  return (
    <Card>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className={`mt-2 text-3xl font-bold text-gray-900`}>
              {value}
            </p>
          </div>
          <div className={`rounded-full p-3 bg-${color}-100`}>
            <Icon className={`h-6 w-6 text-${color}-600`} />
          </div>
        </div>
        {description && (
          <p className="mt-4 text-sm text-gray-600 flex items-center">
            {description}
          </p>
        )}
      </div>
    </Card>
  );
};

const LoadingSpinner = () => (
  <div className="flex justify-center items-center h-40">
    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
  </div>
);

const ErrorMessage = ({ message }) => (
  <div className="flex justify-center items-center h-40">
    <div className="text-center">
      <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
      <p className="text-red-600">{message}</p>
      <button 
        className="mt-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-md text-sm hover:bg-blue-100 transition-colors"
        onClick={() => window.location.reload()}
      >
        Retry
      </button>
    </div>
  </div>
);

// Custom hooks to fetch data from the API
const useDashboardStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await analyticsService.getDashboardStats();
        setStats(response.data);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setError('Failed to load dashboard statistics. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  return { stats, loading, error };
};

const useCampaignStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await analyticsService.getCampaignStats();
        setStats(response.data);
      } catch (err) {
        console.error('Error fetching campaign stats:', err);
        setError('Failed to load campaign statistics. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  return { stats, loading, error };
};

const useContactStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await analyticsService.getContactStats();
        setStats(response.data);
      } catch (err) {
        console.error('Error fetching contact stats:', err);
        setError('Failed to load contact statistics. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  return { stats, loading, error };
};

const useCampaignPerformance = (limit = 10) => {
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await analyticsService.getCampaignPerformance(limit);
        setPerformance(response.data);
      } catch (err) {
        console.error('Error fetching campaign performance:', err);
        setError('Failed to load campaign performance data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [limit]);
  
  return { performance, loading, error };
};

const useDeliveryTiming = () => {
  const [byTime, setByTime] = useState([]);
  const [byDay, setByDay] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch both delivery timing datasets in parallel
        const [timeResponse, dayResponse] = await Promise.all([
          analyticsService.getDeliveryByTime(),
          analyticsService.getDeliveryByDay()
        ]);
        
        // Transform the time data to include hour information
        const timeData = timeResponse.data.map((item, index) => ({
          ...item,
          hour: `${index}:00`
        }));
        
        setByTime(timeData);
        setByDay(dayResponse.data);
      } catch (err) {
        console.error('Error fetching delivery timing data:', err);
        setError('Failed to load delivery timing data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
  
  return { byTime, byDay, loading, error };
};

const useMonthlyActivity = (months = 6) => {
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await analyticsService.getMonthlyActivity(months);
        setActivity(response.data);
      } catch (err) {
        console.error('Error fetching monthly activity:', err);
        setError('Failed to load monthly activity data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [months]);
  
  return { activity, loading, error };
};

const useReportGenerator = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [campaignReport, setCampaignReport] = useState([]);
  const [contactReport, setContactReport] = useState([]);
  const [messageReport, setMessageReport] = useState([]);
  
  // Generate campaign report from API
  const generateCampaignReport = async (filters) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await analyticsService.generateCampaignReport(filters);
      setCampaignReport(data.data);
      return data;
    } catch (err) {
      console.error('Error generating campaign report:', err);
      setError('Failed to generate campaign report. Please try again.');
      return [];
    } finally {
      setLoading(false);
    }
  };
  
  // Generate contact report from API
  const generateContactReport = async (filters) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await analyticsService.generateContactReport(filters);
      setContactReport(data.data);
      return data;
    } catch (err) {
      console.error('Error generating contact report:', err);
      setError('Failed to generate contact report. Please try again.');
      return [];
    } finally {
      setLoading(false);
    }
  };
  
  // Generate message report from API - New function
  const generateMessageReport = async (filters: MessageReportFilters) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await analyticsService.generateMessageReport(filters);
      setMessageReport(data);
      return data;
    } catch (err) {
      console.error('Error generating message report:', err);
      setError('Failed to generate message report. Please try again.');
      return [];
    } finally {
      setLoading(false);
    }
  };
  
  const exportCampaignReport = async (filters, format) => {
    setLoading(true);
    setError(null);
    
    try {
      const blob = await analyticsService.exportCampaignReport(filters, format);
      
      // Create download with the correct MIME type
      const contentType = format === 'csv' ? 'text/csv' : 
                          format === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 
                          'application/pdf';
      
      saveAs(new Blob([blob], { type: contentType }), `campaign_report_${new Date().toISOString().slice(0, 10)}.${format}`);
      
      return true;
    } catch (err) {
      console.error('Error exporting campaign report:', err);
      setError(`Failed to export report: ${err.response?.data?.message || err.message}`);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  const exportContactReport = async (filters, format) => {
    setLoading(true);
    setError(null);
    
    try {
      const blob = await analyticsService.exportContactReport(filters, format);
      
      // Create download with the correct MIME type
      const contentType = format === 'csv' ? 'text/csv' : 
                          format === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 
                          'application/pdf';
      
      saveAs(new Blob([blob], { type: contentType }), `contact_report_${new Date().toISOString().slice(0, 10)}.${format}`);
      
      return true;
    } catch (err) {
      console.error('Error exporting contact report:', err);
      setError(`Failed to export report: ${err.response?.data?.message || err.message}`);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  // Export message report - New function
  const exportMessageReport = async (filters: MessageReportFilters, format: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const blob = await analyticsService.exportMessageReport(filters, format);
      
      // Create download with the correct MIME type
      const contentType = format === 'csv' ? 'text/csv' : 
                          format === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 
                          'application/pdf';
      
      saveAs(new Blob([blob], { type: contentType }), `message_report_${new Date().toISOString().slice(0, 10)}.${format}`);
      
      return true;
    } catch (err) {
      console.error('Error exporting message report:', err);
      setError(`Failed to export report: ${err.response?.data?.message || err.message}`);
      return false;
    } finally {
      setLoading(false);
    }
  };
  
  return {
    loading,
    error,
    campaignReport,
    contactReport,
    messageReport,
    generateCampaignReport,
    generateContactReport,
    generateMessageReport,
    exportCampaignReport,
    exportContactReport,
    exportMessageReport
  };
};

// Main Dashboard Component
export default function AnalyticsDashboard() {
  const { stats: dashboardStats, loading: dashboardLoading, error: dashboardError } = useDashboardStats();
  const { stats: campaignStats, loading: campaignLoading, error: campaignError } = useCampaignStats();
  const { stats: contactStats, loading: contactLoading, error: contactError } = useContactStats();
  const { performance, loading: performanceLoading, error: performanceError } = useCampaignPerformance();
  const { byTime, byDay, loading: timingLoading, error: timingError } = useDeliveryTiming();
  const { activity, loading: activityLoading, error: activityError } = useMonthlyActivity();
  const { 
    loading: reportLoading, 
    error: reportError,
    campaignReport, 
    contactReport,
    messageReport, 
    generateCampaignReport, 
    generateContactReport,
    generateMessageReport, 
    exportCampaignReport, 
    exportContactReport,
    exportMessageReport
  } = useReportGenerator();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [reportActiveTab, setReportActiveTab] = useState('campaign');
  const [dateRange, setDateRange] = useState({ 
    startDate: '', 
    endDate: '' 
  });
  const [filters, setFilters] = useState({
    status: '',
    group_id: '',
    messageType: 'all' // Add this for message type filter
  });
  const [exportFormat, setExportFormat] = useState('csv');
  const [selectedTimeframe, setSelectedTimeframe] = useState('month');
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [quickDatePreset, setQuickDatePreset] = useState('');
  const [showTutorial, setShowTutorial] = useState(false);
  const [toast, setToast] = useState(null);
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];
  const reportContentRef = useRef(null);
  
  // Show toast notification
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };
  
  // Handle quick date range selection
  useEffect(() => {
    if (quickDatePreset) {
      const today = new Date();
      let startDate = new Date();
      const endDate = today.toISOString().split('T')[0]; // Format as YYYY-MM-DD
      
      switch (quickDatePreset) {
        case 'today':
          startDate = today;
          break;
        case 'yesterday':
          startDate.setDate(today.getDate() - 1);
          break;
        case 'last7days':
          startDate.setDate(today.getDate() - 7);
          break;
        case 'last30days':
          startDate.setDate(today.getDate() - 30);
          break;
        case 'thisMonth':
          startDate = new Date(today.getFullYear(), today.getMonth(), 1);
          break;
        case 'lastMonth':
          startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
          const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
          setDateRange({
            startDate: startDate.toISOString().split('T')[0],
            endDate: lastDayOfLastMonth.toISOString().split('T')[0]
          });
          return;
        case 'thisYear':
          startDate = new Date(today.getFullYear(), 0, 1);
          break;
        default:
          return;
      }
      
      setDateRange({
        startDate: startDate.toISOString().split('T')[0],
        endDate
      });
    }
  }, [quickDatePreset]);
  
  // Format data for charts
  const statusData = campaignStats?.campaignsByStatus 
    ? Object.entries(campaignStats.campaignsByStatus).map(([status, count], index) => ({
        name: status,
        value: count,
        color: COLORS[index % COLORS.length]
      }))
    : [];
  
  // Format time data for the hourly chart
  const timeData = byTime.map(item => ({
    hour: item.hour,
    campaign: item.campaign,
    instant: item.instant,
    total: item.total
  }));
  
  // Format day data for the daily chart
  const dayData = byDay ? Object.entries(byDay).map(([day, data]) => ({
    day,
    campaign: data.campaign,
    instant: data.instant,
    total: data.total
  })) : [];
  
  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({ ...prev, [name]: value }));
    
    // Reset quick date preset when manually changing dates
    setQuickDatePreset('');
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

// Update the handleGenerateReport function
const handleGenerateReport = async () => {
  const reportFilters = {
    ...dateRange,
    ...filters
  };
  
  try {
    if (reportActiveTab === 'campaign') {
      await generateCampaignReport(reportFilters);
      showToast('Campaign report generated successfully', 'success');
    } else if (reportActiveTab === 'contact') {
      await generateContactReport(reportFilters);
      showToast('Contact report generated successfully', 'success');
    } else if (reportActiveTab === 'message') {
      await generateMessageReport(reportFilters);
      showToast('Message report generated successfully', 'success');
    }
    
    // Scroll to report content
    if (reportContentRef.current) {
      reportContentRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  } catch (err) {
    showToast(`Failed to generate report: ${err.message}`, 'error');
  }
};

const handleExport = async () => {
  const reportFilters = {
    ...dateRange,
    ...filters
  };
  
  try {
    let success = false;
    
    if (reportActiveTab === 'campaign') {
      success = await exportCampaignReport(reportFilters, exportFormat);
    } else if (reportActiveTab === 'contact') {
      success = await exportContactReport(reportFilters, exportFormat);
    } else if (reportActiveTab === 'message') {
      success = await exportMessageReport(reportFilters, exportFormat);
    }
    
    if (success) {
      showToast(`Report exported successfully as ${exportFormat.toUpperCase()}`, 'success');
    }
  } catch (err) {
    showToast(`Export failed: ${err.message}`, 'error');
  }
};

  
  // Define columns for the report tables
  const campaignColumns = [
    { header: 'ID', accessorKey: 'id', sortable: true },
    { header: 'Campaign Name', accessorKey: 'name', sortable: true },
    { 
      header: 'Status', 
      accessorKey: 'status', 
      sortable: true,
      cell: ({getValue}) => {
        const status = getValue();
        let statusClass = '';
        
        switch(status.toLowerCase()) {
          case 'active':
            statusClass = 'bg-green-100 text-green-800';
            break;
          case 'completed':
            statusClass = 'bg-blue-100 text-blue-800';
            break;
          case 'scheduled':
            statusClass = 'bg-yellow-100 text-yellow-800';
            break;
          case 'draft':
            statusClass = 'bg-gray-100 text-gray-800';
            break;
          default:
            statusClass = 'bg-gray-100 text-gray-800';
        }
        
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClass}`}>
            {status}
          </span>
        );
      }
    },
    { 
      header: 'Created At', 
      accessorKey: 'created_at',
      sortable: true,
      cell: ({getValue}) => {
        const date = new Date(getValue());
        return date.toLocaleDateString();
      }
    },
    { header: 'Recipients', accessorKey: 'total_recipients', sortable: true },
    { header: 'Sent', accessorKey: 'sent_count', sortable: true },
    { header: 'Failed', accessorKey: 'failed_count', sortable: true },
    { 
      header: 'Success Rate', 
      accessorKey: 'success_rate',
      sortable: true,
      cell: ({getValue}) => `${getValue()}%`
    }
  ];

  const contactColumns = [
    { header: 'ID', accessorKey: 'id', sortable: true },
    { header: 'Name', accessorKey: 'full_name', sortable: true },
    { header: 'Phone', accessorKey: 'phone_number', sortable: true },
    { header: 'Email', accessorKey: 'email', sortable: true },
    { 
      header: 'Created At', 
      accessorKey: 'created_at',
      sortable: true,
      cell: ({getValue}) => {
        const date = new Date(getValue());
        return date.toLocaleDateString();
      }
    },
    { header: 'Campaigns', accessorKey: 'campaign_count', sortable: true }
  ];
  
  // Define columns by active tab
  const activeColumns = reportActiveTab === 'campaign' ? campaignColumns : contactColumns;
  
  // Calculate stats data
  let statsData = {
    campaigns: {
      total: dashboardStats?.totalCampaigns || 0,
      active: dashboardStats?.activeCampaigns || 0,
      description: dashboardStats ? `${dashboardStats.activeCampaigns} active campaigns` : ""
    },
    contacts: {
      total: dashboardStats?.totalContacts || 0,
      groups: dashboardStats?.totalGroups || 0,
      description: contactStats ? `${contactStats.totalGroups || 0} contact groups` : ""
    },
    templates: {
      total: dashboardStats?.totalTemplates || 0,
      description: "SMS template library"
    },
    delivery: {
      rate: dashboardStats?.successRate || campaignStats?.successRate || 0,
      total: dashboardStats?.deliveredMessages || campaignStats?.totalSentMessages || 0,
      description: dashboardStats ? `${dashboardStats.deliveredMessages?.toLocaleString() || 0} messages delivered` : ""
    }
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      
      
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboardLoading ? (
          <>
            <div className="h-32 bg-gray-100 animate-pulse rounded-lg"></div>
            <div className="h-32 bg-gray-100 animate-pulse rounded-lg"></div>
            <div className="h-32 bg-gray-100 animate-pulse rounded-lg"></div>
            <div className="h-32 bg-gray-100 animate-pulse rounded-lg"></div>
          </>
        ) : dashboardError ? (
          <div className="col-span-3">
            <ErrorMessage message={dashboardError} />
          </div>
        ) : (
          <>
            <StatCard
              title="Campaigns"
              value={statsData.campaigns.total}
              icon={FileText}
              description={statsData.campaigns.description}
              color="blue"
            />
            
            <StatCard
              title="Contacts"
              value={statsData.contacts.total.toLocaleString()}
              icon={Users}
              description={statsData.contacts.description}
              color="green"
            />
            
            <StatCard
              title="Templates"
              value={statsData.templates.total}
              icon={BookTemplate}
              description={statsData.templates.description}
              color="purple"
            />
            
            {/* <StatCard
              title="Success Rate"
              value={`${statsData.delivery.rate}%`}
              icon={TrendingUp}
              description={statsData.delivery.description}
              color="amber"
            /> */}
          </>
        )}
      </div>
      
      {/* Main Tabs */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              className={`py-4 px-6 text-sm font-medium ${activeTab === 'overview' ? 'text-blue-600 border-b-2 border-blue-500' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`py-4 px-6 text-sm font-medium ${activeTab === 'performance' ? 'text-blue-600 border-b-2 border-blue-500' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('performance')}
            >
              Performance
            </button>
            <button
              className={`py-4 px-6 text-sm font-medium ${activeTab === 'reports' ? 'text-blue-600 border-b-2 border-blue-500' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('reports')}
            >
              Reports
            </button>
          </nav>
        </div>
        
        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Monthly Activity Chart */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Activity</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {activityLoading ? (
                    <LoadingSpinner />
                  ) : activityError ? (
                    <ErrorMessage message={activityError} />
                  ) : (
                    <ResponsiveContainer width="100%" height={320}>
                      <AreaChart
                        data={activity}
                        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorMessages" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#8884d8" stopOpacity={0.1}/>
                          </linearGradient>
                          <linearGradient id="colorCampaigns" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#82ca9d" stopOpacity={0.1}/>
                          </linearGradient>
                          <linearGradient id="colorContacts" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ffc658" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#ffc658" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis 
                          dataKey="label" 
                          tick={{ fontSize: 12 }}
                          tickLine={false}
                        />
                        <YAxis 
                          tickFormatter={(value) => value.toLocaleString()}
                          tick={{ fontSize: 12 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip 
                          formatter={(value) => [value.toLocaleString(), '']}
                          labelStyle={{ fontWeight: 'bold' }}
                          contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                        />
                        <Legend 
                          verticalAlign="top" 
                          height={36}
                          formatter={(value) => <span className="text-sm font-medium">{value}</span>}
                        />
                        <Area
                          type="monotone"
                          dataKey="total_messages"
                          name="Messages Sent"
                          stroke="#8884d8"
                          fillOpacity={1}
                          fill="url(#colorMessages)"
                          strokeWidth={2}
                        />
                        <Area
                          type="monotone"
                          dataKey="campaigns"
                          name="Campaigns"
                          stroke="#82ca9d"
                          fillOpacity={1}
                          fill="url(#colorCampaigns)"
                          strokeWidth={2}
                        />
                        <Area
                          type="monotone"
                          dataKey="contacts"
                          name="New Contacts"
                          stroke="#ffc658"
                          fillOpacity={1}
                          fill="url(#colorContacts)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Campaign Status Pie Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Campaign Status Distribution</CardTitle>
                    <CardDescription>Breakdown of campaigns by current status</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {campaignLoading ? (
                      <LoadingSpinner />
                    ) : campaignError ? (
                      <ErrorMessage message={campaignError} />
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={statusData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {statusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            formatter={(value) => [`${value} campaigns`, '']}
                            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                          />
                          <Legend 
                            layout="vertical" 
                            verticalAlign="middle" 
                            align="right"
                            formatter={(value) => <span className="text-sm">{value}</span>}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                {/* Campaigns by Month */}
                <Card>
                  <CardHeader>
                    <CardTitle>Campaigns by Month</CardTitle>
                    <CardDescription>Monthly campaign creation trends</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {campaignLoading ? (
                      <LoadingSpinner />
                    ) : campaignError ? (
                      <ErrorMessage message={campaignError} />
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={campaignStats?.monthlyCampaigns}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis 
                            dataKey="month" 
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                          />
                          <YAxis 
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip 
                            formatter={(value) => [`${value} campaigns`, '']}
                            labelFormatter={(label) => `${label}`}
                            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                          />
                          <Legend />
                          <Bar 
                            dataKey="count" 
                            name="Campaigns" 
                            fill="#8884d8" 
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Performance Tab */}
          {activeTab === 'performance' && (
            <div className="space-y-6">
              {/* Campaign Performance Bar Chart */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Campaign Performance</CardTitle>
                      <CardDescription>Success rate and message volume by campaign</CardDescription>
                    </div>
                    <div className="flex space-x-2">
                      <select className="bg-white border border-gray-300 text-gray-700 py-1 px-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="10">Top 10</option>
                        <option value="20">Top 20</option>
                        <option value="all">All</option>
                      </select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {performanceLoading ? (
                    <LoadingSpinner />
                  ) : performanceError ? (
                    <ErrorMessage message={performanceError} />
                  ) : (
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart
                        data={performance}
                        margin={{
                          top: 20,
                          right: 30,
                          left: 20,
                          bottom: 60,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis 
                          dataKey="name" 
                          angle={-45} 
                          textAnchor="end"
                          height={60}
                          interval={0} 
                          tick={{ fontSize: 12 }}
                          tickLine={false}
                        />
                        <YAxis 
                          tick={{ fontSize: 12 }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => value.toLocaleString()}
                        />
                        <Tooltip 
                          formatter={(value) => [value.toLocaleString(), '']}
                          contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                        />
                        <Legend />
                        <Bar 
                          dataKey="sent_count" 
                          name="Sent" 
                          stackId="a" 
                          fill="#82ca9d" 
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar 
                          dataKey="failed_count" 
                          name="Failed" 
                          stackId="a" 
                          fill="#ff8042" 
                          radius={[4, 0, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              {/* Delivery Timing Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Delivery by Hour */}
                <Card>
                  <CardHeader>
                    <CardTitle>Delivery by Hour</CardTitle>
                    <CardDescription>Message volume distribution by hour of day</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {timingLoading ? (
                      <LoadingSpinner />
                    ) : timingError ? (
                      <ErrorMessage message={timingError} />
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={timeData}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis 
                            dataKey="hour" 
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                          />
                          <YAxis 
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip 
                            formatter={(value) => [`${value} messages`, '']}
                            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                          />
                          <Legend />
                          <Bar 
                            dataKey="total" 
                            name="Total Messages" 
                            fill="#8884d8" 
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                {/* Delivery by Day */}
                <Card>
                  <CardHeader>
                    <CardTitle>Delivery by Day</CardTitle>
                    <CardDescription>Message volume distribution by day of week</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {timingLoading ? (
                      <LoadingSpinner />
                    ) : timingError ? (
                      <ErrorMessage message={timingError} />
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={dayData}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis 
                            dataKey="day" 
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                          />
                          <YAxis 
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip 
                            formatter={(value) => [`${value} messages`, '']}
                            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                          />
                          <Legend />
                          <Bar 
                            dataKey="total" 
                            name="Total Messages" 
                            fill="#82ca9d" 
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Contact Distribution */}
              {contactStats && (
                <Card>
                  <CardHeader>
                    <CardTitle>Contact Group Distribution</CardTitle>
                    <CardDescription>Contact distribution across groups</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {contactLoading ? (
                      <LoadingSpinner />
                    ) : contactError ? (
                      <ErrorMessage message={contactError} />
                    ) : (
                      <ResponsiveContainer width="100%" height={400}>
                        <BarChart
                          data={contactStats.contactsByGroups}
                          margin={{
                            top: 20,
                            right: 30,
                            left: 20,
                            bottom: 60,
                          }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis 
                            dataKey="name" 
                            angle={-45} 
                            textAnchor="end"
                            height={60}
                            interval={0} 
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                          />
                          <YAxis 
                            tick={{ fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                          />
                          <Tooltip 
                            formatter={(value) => [`${value} contacts`, '']}
                            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                          />
                          <Bar 
                            dataKey="count" 
                            name="Contacts" 
                            fill="#8884d8" 
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
          
          {/* Reports Tab */}
{activeTab === 'reports' && (
  <Card className="border-0 shadow-none">
    <CardHeader>
      <CardTitle>Generate Reports</CardTitle>
      <CardDescription>Create and export detailed analytics reports for campaigns and instant messages</CardDescription>
    </CardHeader>
    <CardContent>
      <div className="space-y-6">
        {/* Report Type Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px space-x-8">
            <button
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                reportActiveTab === 'campaign'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setReportActiveTab('campaign')}
            >
              Campaign Reports
            </button>
            <button
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                reportActiveTab === 'contact'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setReportActiveTab('contact')}
            >
              Contact Reports
            </button>
            <button
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                reportActiveTab === 'message'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setReportActiveTab('message')}
            >
              Message Reports
            </button>
          </nav>
        </div>
        
        {/* Report Filters */}
        <div className="grid gap-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Date Range */}
            <div className="space-y-2 md:col-span-4">
              <label className="block text-sm font-medium text-gray-700">Date Range</label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="startDate" className="sr-only">Start Date</label>
                  <input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={dateRange.startDate}
                    onChange={handleDateChange}
                    placeholder="Start Date"
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="endDate" className="sr-only">End Date</label>
                  <input
                    id="endDate"
                    name="endDate"
                    type="date"
                    value={dateRange.endDate}
                    onChange={handleDateChange}
                    placeholder="End Date"
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
              </div>
            </div>
            
            {/* Quick Date Preset */}
            <div className="space-y-2 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Quick Select</label>
              <select
                value={quickDatePreset}
                onChange={(e) => setQuickDatePreset(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="">Select Range</option>
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="last7days">Last 7 Days</option>
                <option value="last30days">Last 30 Days</option>
                <option value="thisMonth">This Month</option>
                <option value="lastMonth">Last Month</option>
                <option value="thisYear">This Year</option>
              </select>
            </div>
            
            {/* Campaign-specific filters */}
            {reportActiveTab === 'campaign' && (
              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            )}
            
            {/* Message-specific filters */}
            {reportActiveTab === 'message' && (
              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Message Type</label>
                <select
                  value={filters.messageType}
                  onChange={(e) => handleFilterChange('messageType', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="all">All Messages</option>
                  <option value="campaign">Campaign Messages</option>
                  <option value="instant">Instant Messages</option>
                </select>
              </div>
            )}
            
            {/* Contact-specific filters */}
            {(reportActiveTab === 'contact' || reportActiveTab === 'message') && contactStats && (
              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Contact Group</label>
                <select
                  value={filters.group_id}
                  onChange={(e) => handleFilterChange('group_id', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">All Groups</option>
                  {contactStats.contactsByGroups?.map((group, index) => (
                    <option key={index} value={index + 1}>{group.name}</option>
                  ))}
                </select>
              </div>
            )}
            
            {/* Export format */}
            <div className="space-y-2 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Export Format</label>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="csv">CSV</option>
                <option value="xlsx">Excel</option>
                <option value="pdf">PDF</option>
              </select>
            </div>
            
            <div className="md:col-span-2 flex flex-col justify-end">
              <div className="space-y-2 md:space-y-0 md:flex md:space-x-2">
                <button 
                  onClick={handleGenerateReport}
                  disabled={reportLoading}
                  className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {reportLoading ? (
                    <>
                      <Loader2 className="inline mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <BarChart2 className="inline mr-2 h-4 w-4" />
                      Generate
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Results Description */}
        {((reportActiveTab === 'campaign' && campaignReport.length > 0) || 
          (reportActiveTab === 'contact' && contactReport.length > 0) ||
          (reportActiveTab === 'message' && messageReport.length > 0)) && (
          <div className="flex items-center justify-between mb-4" ref={reportContentRef}>
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                {reportActiveTab === 'campaign' ? 'Campaign Report' : 
                 reportActiveTab === 'contact' ? 'Contact Report' : 'Message Report'} Results
              </h3>
              <p className="text-sm text-gray-500">
                {reportActiveTab === 'campaign' 
                  ? `${campaignReport.length} campaigns` 
                  : reportActiveTab === 'contact'
                  ? `${contactReport.length} contacts`
                  : `${messageReport.length} messages`} found
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="relative inline-block">
                <button 
                  onClick={handleExport}
                  disabled={reportLoading}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export as {exportFormat.toUpperCase()}
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Message Report Table */}
        {reportActiveTab === 'message' && messageReport.length > 0 && (
          <div className="mt-6 bg-white border border-gray-200 rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipient</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {messageReport.map((message, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{message.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          message.type === 'Campaign' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                          {message.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{message.campaign_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{message.recipient}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{message.phone_number}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          message.status === 'sent' 
                            ? 'bg-green-100 text-green-800' 
                            : message.status === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {message.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{message.created_at}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{message.sent_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Pagination controls */}
            <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">1</span> to <span className="font-medium">{messageReport.length}</span> of <span className="font-medium">{messageReport.length}</span> results
                  </p>
                </div>
                <div>
                  <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                    <button className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0">
                      <span className="sr-only">Previous</span>
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button aria-current="page" className="relative z-10 inline-flex items-center bg-blue-600 px-4 py-2 text-sm font-semibold text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                      1
                    </button>
                    <button className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0">
                      <span className="sr-only">Next</span>
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Campaign Report Table */}
        {reportActiveTab === 'campaign' && campaignReport.length > 0 && (
          <div className="mt-6 bg-white border border-gray-200 rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipients</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Failed</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Success Rate</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {campaignReport.map((campaign, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{campaign.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          campaign.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : campaign.status === 'completed'
                            ? 'bg-blue-100 text-blue-800'
                            : campaign.status === 'scheduled'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {campaign.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.created_at}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.total_recipients}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.sent_count}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.failed_count}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.success_rate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Pagination controls */}
            <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">1</span> to <span className="font-medium">{campaignReport.length}</span> of <span className="font-medium">{campaignReport.length}</span> results
                  </p>
                </div>
                <div>
                  <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                    <button className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0">
                      <span className="sr-only">Previous</span>
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button aria-current="page" className="relative z-10 inline-flex items-center bg-blue-600 px-4 py-2 text-sm font-semibold text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                      1
                    </button>
                    <button className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0">
                      <span className="sr-only">Next</span>
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contact Report Table */}
        {reportActiveTab === 'contact' && contactReport.length > 0 && (
          <div className="mt-6 bg-white border border-gray-200 rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaigns</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {contactReport.map((contact, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contact.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{contact.full_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contact.phone_number}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contact.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contact.created_at}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contact.campaign_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Pagination controls */}
            <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">1</span> to <span className="font-medium">{contactReport.length}</span> of <span className="font-medium">{contactReport.length}</span> results
                  </p>
                </div>
                <div>
                  <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                    <button className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0">
                      <span className="sr-only">Previous</span>
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <button aria-current="page" className="relative z-10 inline-flex items-center bg-blue-600 px-4 py-2 text-sm font-semibold text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                      1
                    </button>
                    <button className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0">
                      <span className="sr-only">Next</span>
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </CardContent>
  </Card>
)}
        </div>
      </div>
      
    </div>
  );
}