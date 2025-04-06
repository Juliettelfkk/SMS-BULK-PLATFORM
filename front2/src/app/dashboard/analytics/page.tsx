// pages/dashboard/analytics.tsx
"use client";
import React, { useState } from 'react';
import { 
  useGeneralStats, 
  useCampaignPerformance, 
  useDeliveryTiming, 
  useMonthlyActivity,
  useReportGenerator
} from '@/hooks/useAnalytics';
import AuthService from "@/services/api/authService";
import Breadcrumb from '@/components/ui/Breadcrumb';
import { 
  BarChartBig, 
  FileBarChart, 
  FileText, 
  PieChart,
  Calendar,
  Download,
  ChevronDown
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import DataTable from '@/components/DataTable';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

// Card components
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children, className = "" }) => (
  <div className={`flex items-center justify-between p-4 border-b border-gray-200 ${className}`}>
    {children}
  </div>
);

const CardTitle = ({ children, className = "" }) => (
  <h3 className={`text-lg font-semibold text-gray-800 ${className}`}>{children}</h3>
);

const CardContent = ({ children, className = "" }) => (
  <div className={`p-4 ${className}`}>{children}</div>
);

// Chart components
const StatCard = ({ title, value, icon, color, subvalue, subtitle }) => {
  const IconComponent = icon;
  
  return (
    <Card>
      <div className="p-6 flex items-center justify-between">
        <div>
          <p className={`text-sm font-medium text-${color}-600`}>{title}</p>
          <p className={`text-2xl font-bold text-${color}-800`}>{value}</p>
          {subvalue && (
            <p className={`text-xs text-${color}-600 mt-1`}>
              {subvalue} {subtitle}
            </p>
          )}
        </div>
        <div className={`p-4 bg-${color}-500 rounded-full`}>
          <IconComponent className="h-6 w-6 text-white" />
        </div>
      </div>
    </Card>
  );
};

// Report generator component
const ReportGenerator = () => {
  const t = useTranslations('analytics');
  const [dateRange, setDateRange] = useState({
    from: null,
    to: null
  });
  const [reportType, setReportType] = useState("campaign");
  const [status, setStatus] = useState("");
  const [groupId, setGroupId] = useState("");
  const { loading, generateCampaignReport, generateContactsReport, exportCampaignReport, exportContactsReport } = useReportGenerator();
  const [reportData, setReportData] = useState([]);
  const { toast } = useToast();
  
  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({
      ...prev,
      [name]: value ? new Date(value) : null
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const filters = {
      startDate: dateRange.from ? dateRange.from.toISOString().split('T')[0] : '',
      endDate: dateRange.to ? dateRange.to.toISOString().split('T')[0] : '',
      status: status || undefined,
      group_id: groupId || undefined
    };
    
    try {
      let data;
      if (reportType === "campaign") {
        data = await generateCampaignReport(filters);
      } else {
        data = await generateContactsReport(filters);
      }
      
      setReportData(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate report",
        variant: "destructive"
      });
    }
  };
  
  const handleExport = async () => {
    const filters = {
      startDate: dateRange.from ? dateRange.from.toISOString().split('T')[0] : '',
      endDate: dateRange.to ? dateRange.to.toISOString().split('T')[0] : '',
      status: status || undefined,
      group_id: groupId || undefined
    };
    
    try {
      if (reportType === "campaign") {
        await exportCampaignReport(filters);
      } else {
        await exportContactsReport(filters);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export report",
        variant: "destructive"
      });
    }
  };
  
  const campaignColumns = [
    { header: 'ID', accessorKey: 'id' },
    { header: 'Name', accessorKey: 'name' },
    { header: 'Status', accessorKey: 'status' },
    { header: 'Created At', accessorKey: 'created_at' },
    { header: 'Scheduled At', accessorKey: 'scheduled_at' },
    { header: 'Recipients', accessorKey: 'total_recipients' },
    { header: 'Sent', accessorKey: 'sent_count' },
    { header: 'Failed', accessorKey: 'failed_count' },
    { header: 'Success Rate', accessorKey: 'success_rate', cell: (info) => `${info.getValue()}%` }
  ];
  
  const contactColumns = [
    { header: 'ID', accessorKey: 'id' },
    { header: 'Name', accessorKey: 'full_name' },
    { header: 'Phone', accessorKey: 'phone_number' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Created At', accessorKey: 'created_at' },
    { header: 'Campaign Count', accessorKey: 'campaign_count' }
  ];
  
  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>{t('generateReports')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-1 block">
              {t('reportType')}
            </Label>
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger>
                <SelectValue placeholder={t('selectReportType')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="campaign">{t('campaignReport')}</SelectItem>
                <SelectItem value="contacts">{t('contactsReport')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-1 block">
              {t('dateRange')}
            </Label>
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="from" className="sr-only">From Date</Label>
                <Input
                  id="from"
                  name="from"
                  type="datetime-local"
                  value={dateRange.from ? dateRange.from.toISOString().slice(0, 16) : ''}
                  onChange={handleDateChange}
                  className="w-full"
                />
              </div>
              <div className="flex-1">
                <Label htmlFor="to" className="sr-only">To Date</Label>
                <Input
                  id="to"
                  name="to"
                  type="datetime-local"
                  value={dateRange.to ? dateRange.to.toISOString().slice(0, 16) : ''}
                  onChange={handleDateChange}
                  className="w-full"
                  min={dateRange.from ? dateRange.from.toISOString().slice(0, 16) : undefined}
                />
              </div>
            </div>
          </div>
          
          {reportType === "campaign" && (
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-1 block">
                {t('status')}
              </Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder={t('allStatuses')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('allStatuses')}</SelectItem>
                  <SelectItem value="active">{t('active')}</SelectItem>
                  <SelectItem value="inactive">{t('inactive')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          
          {reportType === "contacts" && (
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-1 block">
                {t('group')}
              </Label>
              <Select value={groupId} onValueChange={setGroupId}>
                <SelectTrigger>
                  <SelectValue placeholder={t('allGroups')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('allGroups')}</SelectItem>
                  {/* Here you would map through available groups */}
                </SelectContent>
              </Select>
            </div>
          )}
          
          <div className="flex items-end gap-2">
            <Button 
              type="submit"
              className="flex-1"
              disabled={loading}
            >
              <FileBarChart className="mr-2 h-4 w-4" />
              {t('generateReport')}
            </Button>
            
            <Button 
              type="button"
              onClick={handleExport}
              variant="outline"
              disabled={loading || reportData.length === 0}
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </form>
        
        {reportData.length > 0 && (
          <div className="mt-6">
            <DataTable
              data={reportData}
              columns={reportType === "campaign" ? campaignColumns : contactColumns}
              loading={loading}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Rest of the component remains the same as in the original file
export default function AnalyticsPage() {
  const t = useTranslations('analytics');
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  
  // Get user permissions on component mount
  React.useEffect(() => {
    const user = AuthService.getUser();
    if (user) {
      setUserPermissions(user.permissions || []);
    }
  }, []);
  
  // Permission check helper functions
  const hasPermission = (permission: string): boolean => {
    return userPermissions.includes(permission);
  };
  
  const { stats, loading: statsLoading } = useGeneralStats();
  const { performance, loading: performanceLoading } = useCampaignPerformance();
  const { byTime, byDay, loading: timingLoading } = useDeliveryTiming();
  const { activity, loading: activityLoading } = useMonthlyActivity();
  
  // Format data for time of day chart
  const timeData = Object.entries(byTime).map(([hour, count]) => ({
    hour: `${hour}:00`,
    count
  }));
  
  // Format data for day of week chart
  const dayData = Object.entries(byDay).map(([day, count]) => ({
    day,
    count
  }));
  
  // Colors for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];
  
  // Format data for campaign status pie chart
  const statusData = stats.campaignsByStatus
    ? Object.entries(stats.campaignsByStatus).map(([status, count], index) => ({
        name: status,
        value: count,
        color: COLORS[index % COLORS.length]
      }))
    : [];
  
  return (
    <div className="p-4 space-y-6">
      <Breadcrumb pageName={t('title')} />
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <StatCard
          title={t('totalCampaigns')}
          value={stats.totalCampaigns}
          icon={FileText}
          color="blue"
          subvalue={stats.activeCampaigns}
          subtitle={t('active')}
        />
        
        <StatCard
          title={t('totalContacts')}
          value={stats.totalContacts}
          icon={BarChartBig}
          color="green"
          subvalue={null}
          subtitle={null}
        />
        
        <StatCard
          title={t('messagesSent')}
          value={stats.totalSentMessages}
          icon={FileBarChart}
          color="purple"
          subvalue={null}
          subtitle={null}
        />
        
        <StatCard
          title={t('deliveryRate')}
          value={`${stats.deliveryRate}%`}
          icon={PieChart}
          color="red"
          subvalue={null}
          subtitle={null}
        />
      </div>
      
      {/* Tabs for different analytics views */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="overview">{t('overview')}</TabsTrigger>
          <TabsTrigger value="reports">{t('reports')}</TabsTrigger>
          <TabsTrigger value="performance">{t('performance')}</TabsTrigger>
          <TabsTrigger value="timing">{t('timing')}</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          {/* Monthly Activity Chart */}
          <Card className="col-span-full">
            <CardHeader>
              <CardTitle>{t('monthlyActivity')}</CardTitle>
            </CardHeader>
            <CardContent>
              {activityLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"/>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart
                    data={activity}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="messages"
                      name={t('messagesSent')}
                      stackId="1"
                      stroke="#8884d8"
                      fill="#8884d8"
                    />
                    <Area
                      type="monotone"
                      dataKey="campaigns"
                      name={t('campaigns')}
                      stackId="2"
                      stroke="#82ca9d"
                      fill="#82ca9d"
                    />
                    <Area
                      type="monotone"
                      dataKey="contacts"
                      name={t('contacts')}
                      stackId="3"
                      stroke="#ffc658"
                      fill="#ffc658"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
          
          {/* Campaign Status Chart */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('campaignStatus')}</CardTitle>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"/>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            
            {/* Top Campaigns */}
            <Card>
              <CardHeader>
                <CardTitle>{t('topCampaigns')}</CardTitle>
              </CardHeader>
              <CardContent>
                {performanceLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"/>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            {t('name')}
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            {t('recipients')}
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            {t('successRate')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {performance.slice(0, 5).map((campaign) => (
                          <tr key={campaign.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {campaign.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {campaign.total_recipients}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              <div className="flex items-center">
                                <div className="w-16 h-2 bg-gray-200 rounded-full mr-2">
                                  <div
                                    className="h-full bg-green-500 rounded-full"
                                    style={{ width: `${campaign.success_rate}%` }}
                                  />
                                </div>
                                <span>{campaign.success_rate}%</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="reports">
          {hasPermission('export_reports') && <ReportGenerator />}
        </TabsContent>
        
        <TabsContent value="performance">
          {/* Campaign Performance */}
          <Card>
            <CardHeader>
              <CardTitle>{t('campaignPerformance')}</CardTitle>
            </CardHeader>
            <CardContent>
              {performanceLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"/>
                </div>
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
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45} 
                      textAnchor="end"
                      height={60}
                      interval={0} 
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="sent_count" name={t('sent')} stackId="a" fill="#82ca9d" />
                    <Bar dataKey="failed_count" name={t('failed')} stackId="a" fill="#ff8042" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="timing">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Delivery by Time of Day */}
            <Card>
              <CardHeader>
                <CardTitle>{t('deliveryByTime')}</CardTitle>
              </CardHeader>
              <CardContent>
                {timingLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"/>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={timeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="count"
                        name={t('messages')}
                        stroke="#8884d8"
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            
            {/* Delivery by Day of Week */}
            <Card>
              <CardHeader>
                <CardTitle>{t('deliveryByDay')}</CardTitle>
              </CardHeader>
              <CardContent>
                {timingLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"/>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={dayData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar
                        dataKey="count"
                        name={t('messages')}
                        fill="#8884d8"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}