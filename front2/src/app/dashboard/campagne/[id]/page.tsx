"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Campagne } from "@/types/campagne";
import campagneService from "@/services/api/campagneService";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  Edit,
  FileText,
  LayoutTemplate,
  Send,
  Tag,
  Trash,
  Upload,
  User,
  Users,
  Eye,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  ClipboardList,
  AlertTriangle,
  Sheet,
  FileSpreadsheet,
  Inbox,
  ChevronDown,
  ChevronUp,
  Flag,
  Download,
  Info
} from "lucide-react";
import DeleteModal from "@/components/forms/DeleteModal";
import CampagneForm from "@/components/forms/CampagneForm";
import { useTemplates } from "@/hooks/useTemplates";
import { useTypes } from "@/hooks/useTypes";
import { DetailItem } from "@/components/ui/DetailItem";
import { Blacklist, Contact } from "@/types/types";
import cronstrue from "cronstrue";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { blacklistService } from "@/services/api/blacklistService";

const StatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case "sent":
      return (
        <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Sent
        </Badge>
      );
      case "pending":
        return (
          <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
        case "partial":
          return (
            <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
              <Clock className="w-3 h-3 mr-1" />
              Partial
            </Badge>
          );
    case "failed":
      return (
        <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
          <XCircle className="w-3 h-3 mr-1" />
          Failed
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="bg-gray-100 text-gray-800">
          {status}
        </Badge>
      );
  }
};

// FIXED: Helper function to format dates consistently with proper timezone handling
// Ensures server dates are correctly displayed in Africa/Algiers timezone
const formatDateTime = (dateString) => {
  if (!dateString) return '';
  
  // Parse the date string
  const date = new Date(dateString);
  
  // For Africa/Algiers timezone specifically, add one hour to correct the display
  // This fixes the one-hour offset between server time and local time
  const correctedDate = new Date(date.getTime() + 3600000); // Add 1 hour (3600000 milliseconds)
  
  // Format in the corrected local timezone with browser's locale
  return correctedDate.toLocaleString(undefined, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false // Use 24-hour format to match your examples
  });
};

// Helper function to check if a scheduled time is in the future
const isScheduledTimeInFuture = (dateString) => {
  if (!dateString) return false;
  
  // Parse the UTC date from the server
  const scheduledDate = new Date(dateString);
  const now = new Date();
  
  // Compare with current time
  return scheduledDate > now;
};

export default function CampaignDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [campagne, setCampagne] = useState<Campagne | null>(null);
  const [loading, setLoading] = useState(true);
  const [recipientsLoading, setRecipientsLoading] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [recipients, setRecipients] = useState<any[]>([]);
  const [recipientsStats, setRecipientsStats] = useState({
    total: 0,
    sent: 0,
    pending: 0,
    failed: 0
  });
  const [currentTab, setCurrentTab] = useState("overview");
  const [expandedFile, setExpandedFile] = useState<number | null>(null);
  const [blacklistedContacts, setBlacklistedContacts] = useState<Blacklist[]>([]);
  const [blacklistCount, setBlacklistCount] = useState<number>(0);
  const [blacklistLoading, setBlacklistLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverTime, setServerTime] = useState<string>('');
  // ADDED: Store timezone offset for display
  const [timezoneName, setTimezoneName] = useState<string>('');

  const { templates } = useTemplates();
  const { types } = useTypes();
  useEffect(() => {
    if (id) {
      fetchRecipients();
    }
  }, [id]);
  // ADDED: Set the timezone name on component mount and verify Africa/Algiers timezone
  useEffect(() => {
    // Get the timezone name or offset
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setTimezoneName(timezone || `UTC${new Date().getTimezoneOffset() / -60}`);
    
    // Console log timezone info for debugging
    console.log('User timezone:', timezone);
    console.log('Current time:', new Date().toISOString());
    console.log('Local time:', new Date().toLocaleString());
  }, []);
  
  const fetchCampagne = async () => {
    setLoading(true);
    try {
      const response = await campagneService.getCampagneById(Number(id));
      setCampagne(response);
      
      // Get server time for reference
      if (response && response.server_time) {
        setServerTime(response.server_time);
      } else {
        // If server doesn't provide its time, use UTC time as approximation
        setServerTime(new Date().toISOString());
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch campaign details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const fetchRecipients = async () => {
    if (!id) return;
    
    setRecipientsLoading(true);
    setRefreshing(true);
    try {
      const response = await campagneService.getCampaignRecipients(Number(id));
      setRecipients(response.data || []);
      
      // Calculate stats
      const stats = {
        total: response.data.length,
        sent: response.data.filter((r: any) => r.status === "sent").length,
        pending: response.data.filter((r: any) => r.status === "pending").length,
        failed: response.data.filter((r: any) => r.status === "failed").length
      };
      setRecipientsStats(stats);
      
      // toast({
      //   description: "Recipient data refreshed successfully",
      //   className: "bg-blue-500 text-white",
      // });
    } catch (error: any) {
      console.error("Failed to fetch recipients:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch recipient data",
        variant: "destructive",
      });
    } finally {
      setRecipientsLoading(false);
      setTimeout(() => setRefreshing(false), 500); // Keep animation for a bit longer for visual feedback
    }
  };
  
  // Fetch blacklist data
  const fetchBlacklistData = async () => {
    if (!campagne?.id) return;
    
    setBlacklistLoading(true);
    try {
      // First, get the count
      const count = await blacklistService.getBlacklistCountByCampaign(campagne.id);
      setBlacklistCount(count);
      
      // Then fetch the actual blacklisted contacts if there are any
      if (count > 0) {
        const response = await blacklistService.getBlacklistByCampaign(campagne.id);
        setBlacklistedContacts(response.data || []);
      } else {
        setBlacklistedContacts([]);
      }
    } catch (error: any) {
      console.error("Error fetching blacklist data:", error);
      setError(error.message || "Failed to fetch blacklist data");
      toast({
        title: "Error",
        description: error.message || "Failed to fetch blacklist data",
        variant: "destructive",
      });
    } finally {
      setBlacklistLoading(false);
    }
  };
  
  useEffect(() => {
    if (id) {
      fetchCampagne();
    }
  }, [id]);
  
  useEffect(() => {
    if (id && currentTab === "recipients") {
      fetchRecipients();
    }
  }, [id, currentTab]);
  
  // Fetch blacklist data when campaign is loaded or tab changes to files
  useEffect(() => {
    if (campagne?.id && (currentTab === "files" || currentTab === "overview")) {
      fetchBlacklistData();
    }
  }, [campagne?.id, currentTab]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      inactive: "bg-gray-200 text-gray-800",
      active: "bg-green-200 text-green-800",
    };
    return colors[status] || "bg-gray-200 text-gray-800";
  };

  const handleDelete = async () => {
    try {
      await campagneService.deleteCampagne(Number(id));
      toast({
        description: "Campaign deleted successfully",
        className: "bg-green-500 text-white",
      });
      router.push("/dashboard/campagne");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete campaign",
        variant: "destructive",
      });
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  const handleFormSubmit = async (campagneData: Campagne) => {
    try {
      await campagneService.updateCampagne(Number(id), campagneData);
      toast({
        description: "Campaign updated successfully",
        className: "bg-green-500 text-white",
      });
      setSuccessMessage("Campaign updated successfully");
      setIsEditModalOpen(false);
      fetchCampagne();
    } catch (error: any) {
      setError(error.message || "Failed to update campaign");
    }
  };

  const handleSendCampaign = async () => {
    setSending(true);
    try {
      // This would need to be implemented in your service
      await campagneService.sendCampaign(Number(id));
      toast({
        description: "Campaign sent successfully",
        className: "bg-green-500 text-white",
      });
      fetchCampagne();
      // Also refresh recipients after sending
      if (currentTab === "recipients") {
        fetchRecipients();
      }
    } catch (error: any) {
      toast({
        title: "Error",
        className: "bg-red-500 text-white",
        description: error.message || "Failed to send campaign",
        variant: "destructive",
      });
    } finally {
      setTimeout(() => setSending(false), 500);
    }
  };

  let displayText = "Not scheduled";

  if (campagne?.schedule_type === "cron" && campagne.cron_expression) {
    try {
      displayText = cronstrue.toString(campagne.cron_expression);
    } catch (e) {
      displayText = "Invalid cron expression";
    }
  } else if (campagne?.scheduled_at) {
    // Use the helper function to format the date with proper timezone handling
    displayText = formatDateTime(campagne.scheduled_at);
  }

  const toggleFileExpand = (fileId: number) => {
    if (expandedFile === fileId) {
      setExpandedFile(null);
    } else {
      setExpandedFile(fileId);
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!campagne) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Campaign Not Found</h1>
        <p className="text-gray-600 mb-6">The campaign you are looking for doesn't exist or has been deleted.</p>
        <Button onClick={() => router.push("/dashboard/campagne")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Campaigns
        </Button>
      </div>
    );
  }

  // Check if campaign is scheduled for the future
  const isUpcoming = isScheduledTimeInFuture(campagne.scheduled_at);

  return (
    <div className="bg-white rounded-lg border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
      {/* Campaign Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center w-full gap-4 mb-4">
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/campagne")}
            className="px-4 py-2 text-primary-600 hover:bg-gray-50 border border-gray-300 rounded-lg w-full sm:w-fit transition-colors duration-200 dark:text-primary-300 dark:border-gray-600"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <div className="flex flex-wrap justify-center sm:justify-end gap-2 sm:gap-3 w-full">
            <Button
              variant="outline"
              className="border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300"
              onClick={() => setIsEditModalOpen(true)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button
              variant="destructive"
              className="bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-500/20 dark:text-red-300"
              onClick={() => setIsDeleteModalOpen(true)}
            >
              <Trash className="h-4 w-4 mr-2" />
              Delete
            </Button>
            {campagne.status === "active" && (campagne.content || campagne.template) ? (
              <Button 
                className={`${sending 
                  ? 'bg-green-400 hover:bg-green-500' 
                  : 'bg-green-500 hover:bg-green-600'} 
                  text-white font-medium shadow-md hover:shadow-lg transform transition-all duration-200 hover:-translate-y-1 dark:bg-green-600 dark:hover:bg-green-700 relative overflow-hidden`}
                onClick={handleSendCampaign}
                disabled={sending}
              >
                {sending && (
                  <span className="absolute inset-0 bg-white/20 animate-pulse"></span>
                )}
                <Send className={`h-4 w-4 mr-2 ${sending ? 'animate-bounce' : ''}`} />
                {sending ? "Sending..." : "Send Now"}
              </Button>
            ) : (
              <Button 
                className="bg-gray-200 text-gray-600 cursor-not-allowed"
                disabled
                title="Campaign must be active to send"
              >
                <Send className="h-4 w-4 mr-2" />
                Send
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                {campagne.name}
              </h1>
              <Badge
                className={`${
                  campagne?.status === "active"
                    ? "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400"
                } px-3 py-1 rounded-full text-sm font-medium`}
              >
                {campagne?.status
                  ? campagne.status.charAt(0).toUpperCase() +
                    campagne.status.slice(1)
                  : "Unknown"}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Created by {campagne.creator?.name || "Unknown"} on {formatDateTime(campagne.created_at)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
              <Tag className="h-4 w-4 mr-1" />
              {campagne.type?.name || "No type"}
            </div>
            <div className="flex items-center bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm">
              <Clock className="h-4 w-4 mr-1" />
              {campagne.schedule_type === "cron" ? "Recurring" : "One-time"}
            </div>
            {campagne.template && (
              <div className="flex items-center bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-sm">
                <LayoutTemplate className="h-4 w-4 mr-1" />
                Template: {campagne.template.name}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs 
        defaultValue="overview" 
        onValueChange={setCurrentTab}
        className="w-full"
      >
        <TabsList className="grid grid-cols-4 mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="recipients">Recipients</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
        </TabsList>
        
        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Campaign Details */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-xl">Campaign Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <DetailItem
                  label="Campaign Status"
                  value={campagne.status === "active"? "Active" : "Inactive"}
                  icon={campagne.status === "active"? 
                    <CheckCircle2 className="h-5 w-5 text-green-500" /> : 
                    <AlertCircle className="h-5 w-5 text-gray-400" />
                  }
                />
                
                <DetailItem
                  label="Campaign Type"
                  value={campagne.type?.name || "—"}
                  icon={<Tag className="h-5 w-5 text-gray-400" />}
                />
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    Schedule
                  </div>
                  <div className="pl-7">
                    <div className="rounded-md bg-gray-50 p-3 dark:bg-gray-800">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            {campagne.schedule_type === "cron" ? "Recurring" : "One-time"}
                          </span>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{displayText}</p>
                        </div>
                        {/* {campagne.scheduled_at && (
                          <Badge className={`${isUpcoming ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {isUpcoming ? "Upcoming" : "Past due"}
                          </Badge>
                        )} */}
                      </div>
                      {campagne.schedule_type === "cron" && campagne.cron_expression && (
                        <div className="mt-2 border-t border-gray-200 pt-2 dark:border-gray-700">
                          <code className="text-xs bg-gray-100 p-1 rounded dark:bg-gray-700">
                            {campagne.cron_expression}
                          </code>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <DetailItem
                  label="Created By"
                  value={campagne.creator?.name || "Unknown"}
                  icon={<User className="h-5 w-5 text-gray-400" />}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <DetailItem
                    label="Created At"
                    value={formatDateTime(campagne.created_at)}
                    icon={<Calendar className="h-5 w-5 text-gray-400" />}
                  />
                  
                  <DetailItem
                    label="Last Updated"
                    value={formatDateTime(campagne.updated_at)}
                    icon={<RefreshCw className="h-5 w-5 text-gray-400" />}
                  />
                </div>
                
                {campagne.sent_at && (
                  <DetailItem
                    label="Last Sent At"
                    value={formatDateTime(campagne.sent_at)}
                    icon={<Send className="h-5 w-5 text-green-500" />}
                  />
                )}

                {/* UPDATED: Time Reference Information with local timezone */}
                <div className="mt-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm flex items-start">
                  <Info className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Schedule Time Reference:</p>
                    <p>All scheduled times are shown in your local timezone ({timezoneName}). Current local time: {new Date().toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Message Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Message Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col max-w-xs">
                  {/* SMS Message Bubble */}
                  <div className="relative flex flex-col bg-gray-100 dark:bg-gray-800 p-4 rounded-xl rounded-tl-none">
                    <div className="flex items-center mb-2">
                      <div className="flex-1 text-xs text-gray-500">
                        to: {campagne.contacts_sample && campagne.contacts_sample.length > 0 
                          ? campagne.contacts_sample[0].phone_number 
                          : "Recipient"}
                      </div>
                      <Badge variant="outline" className="text-xs">Preview</Badge>
                    </div>
                    
                    <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                      {campagne?.preview_content}
                    </p>

                    {/* Time stamp */}
                    <div className="text-xs text-gray-500 mt-2 text-right">
                      {new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
                
                {/* Message Metadata */}
                <div className="mt-6 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Character Count:</span>
                    <span className="font-medium">
                      {campagne.preview_content ? campagne.preview_content.length : 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Message Parts:</span>
                    <span className="font-medium">
                      {Math.ceil((campagne.preview_content?.length || 0) / 160)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Contains Variables:</span>
                    <span className="font-medium">
                      {campagne.template?.variables?.length > 0 ? "Yes" : "No"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Campaign Stats */}
            <Card className="md:col-span-3">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl">Campaign Statistics</CardTitle>
                <Button 
                  className={`bg-blue-500 hover:bg-blue-600 text-white shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1 relative overflow-hidden${refreshing ? ' opacity-90' : ''}`}
                  size="sm" 
                  onClick={fetchRecipients}
                  disabled={refreshing}
                >
                  {refreshing && (
                    <span className="absolute inset-0 bg-white/20 animate-pulse"></span>
                  )}
                  <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? "Refreshing..." : "Refresh"}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
                    <h3 className="font-medium text-blue-700 dark:text-blue-400">Total Recipients</h3>
                    <div className="mt-2 flex items-end justify-between">
                      <span className="text-2xl font-bold text-blue-800 dark:text-blue-300">{recipients.length || 0}</span>
                      <Users className="h-6 w-6 text-blue-500 dark:text-blue-400" />
                    </div>
                  </div>
                  
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
                    <h3 className="font-medium text-green-700 dark:text-green-400">Delivered</h3>
                    <div className="mt-2 flex items-end justify-between">
                      <span className="text-2xl font-bold text-green-800 dark:text-green-300">{recipientsStats.sent}</span>
                      <CheckCircle2 className="h-6 w-6 text-green-500 dark:text-green-400" />
                    </div>
                  </div>
                  
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
                    <h3 className="font-medium text-yellow-700 dark:text-yellow-400">Pending</h3>
                    <div className="mt-2 flex items-end justify-between">
                      <span className="text-2xl font-bold text-yellow-800 dark:text-yellow-300">{recipientsStats.pending}</span>
                      <Clock className="h-6 w-6 text-yellow-500 dark:text-yellow-400" />
                    </div>
                  </div>
                  
                  <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200">
                    <h3 className="font-medium text-red-700 dark:text-red-400">Failed</h3>
                    <div className="mt-2 flex items-end justify-between">
                      <span className="text-2xl font-bold text-red-800 dark:text-red-300">{recipientsStats.failed}</span>
                      <XCircle className="h-6 w-6 text-red-500 dark:text-red-400" />
                    </div>
                  </div>
                </div>
                
                {/* Delivery Progress */}
                {recipientsStats.total > 0 && (
                  <div className="mt-8">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Delivery Progress</h3>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                        <span>Delivery Rate</span>
                        <span>{Math.round((recipientsStats.sent / recipientsStats.total) * 100)}%</span>
                      </div>
                      <Progress 
                        value={(recipientsStats.sent / recipientsStats.total) * 100} 
                        className="h-2"
                      />
                    </div>
                    
                    <div className="flex justify-between mt-4 text-sm">
                      <div className="flex items-center">
                        <div className="h-3 w-3 rounded-full bg-green-500 mr-1"></div>
                        <span>Delivered: {recipientsStats.sent}</span>
                      </div>
                      <div className="flex items-center">
                        <div className="h-3 w-3 rounded-full bg-yellow-500 mr-1"></div>
                        <span>Pending: {recipientsStats.pending}</span>
                      </div>
                      <div className="flex items-center">
                        <div className="h-3 w-3 rounded-full bg-red-500 mr-1"></div>
                        <span>Failed: {recipientsStats.failed}</span>
                      </div>
                    </div>
                  </div>
                )}
                
                
          {/* Blacklisted Contacts Section */}
          {(blacklistCount > 0 || campagne?.id) && (
            <Card className="mt-6">
              <CardHeader className="bg-amber-50 dark:bg-amber-900/20">
                <CardTitle className="text-amber-800 dark:text-amber-300 flex items-center">
                  <Flag className="h-5 w-5 mr-2 text-amber-600 dark:text-amber-400" />
                  Blacklisted Contacts
                </CardTitle>
                <CardDescription className="text-amber-700 dark:text-amber-400">
                  {blacklistCount} contact(s) are blacklisted and won't receive messages from this campaign
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="mt-4">
                  <AccordionItem value="blacklisted">
                    <AccordionTrigger>View blacklisted contacts</AccordionTrigger>
                    <AccordionContent>
                      {blacklistLoading ? (
                        <div className="py-4 text-center">
                          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-amber-600" />
                          <p>Loading blacklisted contacts...</p>
                        </div>
                      ) : (
                        <div className="rounded-md border overflow-hidden">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Phone Number</TableHead>
                                <TableHead>Reason</TableHead>
                                <TableHead>Blacklisted On</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                            {blacklistedContacts.length > 0 ? (
                                blacklistedContacts.map((contact) => (
                                  <TableRow key={contact.id}>
                                    <TableCell>{contact.phone_number}</TableCell>
                                    <TableCell>{contact.reason || "—"}</TableCell>
                                    <TableCell>
                                      {formatDateTime(contact.created_at)}
                                    </TableCell>
                                  </TableRow>
                                ))
                              ) : (
                                <TableRow>
                                  <TableCell colSpan={3} className="text-center py-4 text-gray-500">
                                    No blacklisted contacts found for this campaign.
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                      
                      <div className="mt-4 flex justify-end">
                        <Button 
                          className="text-amber-800 border-amber-300 bg-amber-50 hover:bg-amber-100 transition-colors duration-200"
                          variant="outline" 
                          size="sm"
                          onClick={fetchBlacklistData}
                        >
                          <RefreshCw className={`h-4 w-4 mr-1 ${blacklistLoading ? 'animate-spin' : ''}`} />
                          Refresh Blacklist
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Recipients Tab */}
        <TabsContent value="recipients">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl">Recipients</CardTitle>
                <CardDescription>
                  Total recipients: {recipients.length || 0}
                </CardDescription>
              </div>
              <Button 
                className={`bg-blue-500 hover:bg-blue-600 text-white shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1 relative overflow-hidden${refreshing ? ' opacity-90' : ''}`}
                size="sm" 
                onClick={fetchRecipients}
                disabled={refreshing || recipientsLoading}
              >
                {refreshing && (
                  <span className="absolute inset-0 bg-white/20 animate-pulse"></span>
                )}
                <RefreshCw className={`h-4 w-4 mr-1 ${refreshing || recipientsLoading ? 'animate-spin' : ''}`} />
                {refreshing || recipientsLoading ? "Refreshing..." : "Refresh Data"}
              </Button>
            </CardHeader>
            <CardContent>
            {campagne.contact_files && campagne.contact_files.length > 0 ? (
              <div className="text-center p-4 mb-4 bg-gray-50 dark:bg-gray-800 border rounded-md">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Contacts imported through a file
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  These contacts have been imported via the uploaded file.
                </p>
              </div>
            ) : null}

            {recipientsLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : recipients.length > 0 ? (
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Contact</TableHead>
                      <TableHead>Phone Number</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Sent At</TableHead>
                      <TableHead>Error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recipients.map((recipient: any) => (
                      <TableRow key={recipient.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-primary/10 text-primary">
                                {recipient.contact?.full_name
                                  ? recipient.contact.full_name.charAt(0).toUpperCase()
                                  : "C"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">
                                {recipient.contact?.full_name || "No name"}
                              </div>
                              <div className="text-xs text-gray-500">
                                {recipient.contact?.email || ""}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {recipient.contact?.phone_number}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={recipient.status} />
                        </TableCell>
                        <TableCell>
                          {recipient.sent_at
                            ? formatDateTime(recipient.sent_at)
                            : "Not sent"}
                        </TableCell>
                        <TableCell>
                          {recipient.error && (
                            <span className="text-red-500 text-sm">
                              {recipient.error}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : recipients.length === 0 ? (
              <div className="text-center p-12 border rounded-md bg-gray-50 dark:bg-gray-800">
                <Inbox className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  No recipients found
                </h3>
                <Button 
                  className="bg-blue-500 hover:bg-blue-600 text-white mt-2 shadow-sm hover:shadow-md transition-all duration-200"
                  onClick={fetchRecipients}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Data
                </Button>
              </div>
            ) : null}

            </CardContent>
            
            {/* Contact Groups */}
            {campagne.contact_groups && campagne.contact_groups.length > 0 && (
              <CardFooter className="flex flex-col items-start border-t pt-6">
                <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Contact Groups</h3>
                <div className="flex flex-wrap gap-2">
                  {campagne.contact_groups.map((group: any) => (
                    <Badge key={group.id} variant="secondary" className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {group.name}
                    </Badge>
                  ))}
                </div>
              </CardFooter>
            )}
          </Card>
        </TabsContent>
        
        {/* Content Tab */}
        <TabsContent value="content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Message Content */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Message Content</CardTitle>
              </CardHeader>
              <CardContent>
                {campagne.content ? (
                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700">
                    <pre className="whitespace-pre-wrap text-sm text-gray-900 dark:text-gray-100 font-mono">
                      {campagne.content}
                    </pre>
                  </div>
                ) : (
                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700 text-center">
                    <FileText className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">
                      No message content available
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Template Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Template</CardTitle>
              </CardHeader>
              <CardContent>
                {campagne.template ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md">
                      <div className="flex items-center gap-2">
                        <LayoutTemplate className="h-5 w-5 text-blue-500" />
                        <span className="font-medium text-blue-700 dark:text-blue-300">
                          {campagne.template.name}
                        </span>
                      </div>
                      <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
                        {campagne.template.type}
                      </Badge>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</h3>
                      <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-200">
                        {campagne.template.language}
                      </Badge>
                    </div>
                    
                    {campagne.template.variables && campagne.template.variables.length > 0 && (
                      <div>
                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Variables</h3>
                        <div className="flex flex-wrap gap-1">
                          {campagne.template.variables.map((variable: string) => (
                            <Badge key={variable} variant="outline" className="bg-yellow-50 text-yellow-800 border-yellow-200">
                              {variable}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content</h3>
                      <div className="p-3 border rounded-md bg-gray-50 dark:bg-gray-800 whitespace-pre-wrap text-sm">
                        {campagne.template.content}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700 text-center">
                    <LayoutTemplate className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">No Template</h3>
                    <p className="text-sm text-gray-500">
                      This campaign uses direct message content instead of a template.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Variables Preview */}
            {campagne.template && campagne.template.variables && campagne.template.variables.length > 0 && (
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-xl">Variables Preview</CardTitle>
                  <CardDescription>
                    See how template variables will be replaced with actual recipient data
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Alert className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Variable Replacement Preview</AlertTitle>
                    <AlertDescription>
                      The following shows how variables will be replaced when sending messages to recipients.
                      Actual values will be taken from each contact's data.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="border rounded-md overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Variable</TableHead>
                          <TableHead>Sample Value</TableHead>
                          <TableHead>Source</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {campagne.template.variables.map((variable: string) => (
                          <TableRow key={variable}>
                            <TableCell className="font-mono">{`{{${variable}}}`}</TableCell>
                            <TableCell>
                              {variable === 'full_name' && campagne.contacts_sample && campagne.contacts_sample[0] ? 
                                campagne.contacts_sample[0].full_name || 'John Doe' : 
                                variable === 'phone_number' && campagne.contacts_sample && campagne.contacts_sample[0] ? 
                                campagne.contacts_sample[0].phone_number : 
                                variable === 'email' && campagne.contacts_sample && campagne.contacts_sample[0] ? 
                                campagne.contacts_sample[0].email || 'user@example.com' : 
                                variable === 'date' ? 
                                new Date().toLocaleDateString() : 
                                variable === 'hair' && campagne.contact_files && campagne.contact_files[0]?.headers?.includes('hair') ?
                                "Brown" :
                                `[${variable} value]`
                              }
                            </TableCell>
                            <TableCell>
                              {variable === 'full_name' || variable === 'phone_number' || variable === 'email' || variable === 'address' ? 
                                <Badge variant="outline" className="bg-blue-50 text-blue-700">Contact Data</Badge> : 
                                variable === 'date' || variable === 'time' || variable === 'datetime' ? 
                                <Badge variant="outline" className="bg-green-50 text-green-700">System Variable</Badge> : 
                                <Badge variant="outline" className="bg-orange-50 text-orange-700">Custom Field</Badge>
                              }
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
        
        {/* Files Tab */}
        <TabsContent value="files">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl">Contact Files</CardTitle>
                <CardDescription>
                  Files uploaded for this campaign
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {campagne.contact_files && campagne.contact_files.length > 0 ? (
                <div className="space-y-4">
                  {campagne.contact_files.map((file: any, index: number) => (
                    <div 
                      key={file.id} 
                      className="border rounded-md overflow-hidden bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-all duration-200"
                    >
                      <div 
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                        onClick={() => toggleFileExpand(file.id)}
                      >
                        <div className="flex items-center gap-3">
                          <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                          <div>
                            <div className="font-medium">{file.original_filename}</div>
                            <div className="text-xs text-gray-500">
                              {(file.size / 1024).toFixed(2)} KB • 
                              {file.total_contacts} contacts • 
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {file.error_message && (
                            <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Error
                            </Badge>
                          )}
                          <button 
                            className="text-blue-600 hover:text-blue-800 text-sm flex items-center px-2 py-1 hover:bg-blue-50 rounded transition-all duration-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              try {
                                window.open(file.download_url, '_blank');
                                campagneService.downloadContactFileById(Number(id), file.id);
                                toast({
                                  description: "Download started",
                                  className: "bg-blue-500 text-white",
                                });
                              } catch (error) {
                                toast({
                                  title: "Error",
                                  description: "Failed to download file",
                                  variant: "destructive",
                                });
                              }
                            }}
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </button>
                          {expandedFile === file.id ? (
                            <ChevronUp className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          )}
                        </div>
                      </div>
                      
                      {expandedFile === file.id && (
                        <div className="p-4 border-t bg-gray-50 dark:bg-gray-900">
                          <div className="space-y-4">
                            {file.error_message && (
                              <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Import Error</AlertTitle>
                                <AlertDescription>
                                  {file.error_message}
                                </AlertDescription>
                              </Alert>
                            )}
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">File Details</h4>
                                <div className="text-sm space-y-1">
                                  <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Type:</span>
                                    <span>{file.type}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Size:</span>
                                    <span>{(file.size / 1024).toFixed(2)} KB</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Uploaded:</span>
                                    <span>{formatDateTime(file.created_at)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Total Contacts:</span>
                                    <span>{file.total_contacts}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            {file.headers && file.headers.length > 0 && (
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">File Headers</h4>
                                <div className="flex flex-wrap gap-1">
                                  {file.headers.map((header: string) => (
                                    <Badge key={header} variant="outline" className="bg-gray-100 text-gray-800">
                                      {header}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {/* Template Compatibility Check */}
                            {campagne.template && campagne.template.variables && (
                              <div>
                                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Template Compatibility</h4>
                                {campagne.template.variables.every((v: string) => 
                                  !file.headers || file.headers.includes(v) || 
                                  ['full_name', 'phone_number', 'email', 'address', 'date', 'time', 'datetime'].includes(v)
                                ) ? (
                                  <Alert className="bg-green-50 text-green-800 border-green-100">
                                    <CheckCircle2 className="h-4 w-4" />
                                    <AlertTitle>Compatible</AlertTitle>
                                    <AlertDescription>
                                      This file has all the fields needed for the template.
                                    </AlertDescription>
                                  </Alert>
                                ) : (
                                  <Alert variant="destructive">
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Compatibility Issue</AlertTitle>
                                    <AlertDescription>
                                      The template uses variables that are not present in this file.
                                    </AlertDescription>
                                  </Alert>
                                )}
                              </div>
                            )}
                            
                            <div className="flex justify-end gap-2">
                              <Button 
                                className="bg-blue-500 hover:bg-blue-600 text-white shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  try {
                                    campagneService.downloadContactFileById(Number(id), file.id);
                                    toast({
                                      description: "Download started",
                                      className: "bg-blue-500 text-white",
                                    });
                                  } catch (error: any) {
                                    toast({
                                      title: "Error",
                                      description: error.message || "Failed to download file",
                                      variant: "destructive",
                                    });
                                  }
                                }}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Download File
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-12 border rounded-md bg-gray-50 dark:bg-gray-800">
                  <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No Files Uploaded</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    This campaign doesn't have any contact files uploaded.
                  </p>
              
                </div>
              )}
            </CardContent>
          </Card>
          
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        description={`Are you sure you want to delete the campaign "${campagne.name}"? This action cannot be undone.`}
      />

      {isEditModalOpen && (
        <CampagneForm
          error={error}
          setError={setError}
          successMessage={successMessage}
          setSuccessMessage={setSuccessMessage}
          campagne={campagne}
          closeModal={() => setIsEditModalOpen(false)}
          onSubmit={handleFormSubmit}
          templates={templates}
          types={types}
        />
      )}
    </div>
  );
}