"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  InstantSMS,
  InstantSmsService,
} from "@/services/api/instantSmsService";
import {
  AlertCircle,
  ArrowLeft,
  CheckIcon,
  ClockIcon,
  Loader2,
  User,
  XIcon,
} from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DetailItem } from "@/components/ui/DetailItem";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";

export default function InstantSMSView() {
  const { id } = useParams();
  const router = useRouter();
  const [sms, setSms] = useState<InstantSMS | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState("overview");

  useEffect(() => {
    if (!id) return;

    const fetchSms = async () => {
      try {
        const data = await InstantSmsService.getById(Number(id));
        setSms(data);
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to fetch SMS details",
          className: "bg-red-500 text-white",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSms();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin h-6 w-6 text-gray-500" />
        <span className="ml-2">Loading SMS...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 text-center mt-10">
        <p>{error}</p>
      </div>
    );
  }

  if (!sms) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">SMS Not Found</h1>
        <p className="text-gray-600 mb-6">
          The SMS you are looking for doesn't exist or has been deleted.
        </p>
        <Button
          className="text-white flex items-center"
          onClick={() => router.push("/dashboard/InstantSMS")}
        >
          <ArrowLeft className=" h-4 w-4 mr-2" />
          Back to InstantSMS
        </Button>
      </div>
    );
  }

  const statusStyles = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-300 text-yellow-800 hover:bg-yellow-200"; // Yellow for pending
      case "processing":
        return "bg-blue-300 text-blue-800 hover:bg-blue-200"; // Blue for processing
      case "completed":
        return "bg-green-300 text-green-800  hover:bg-green-200"; // Green for completed
      case "failed":
        return "bg-red-300 text-red-800 hover:bg-red-200"; // Red for failed
      default:
        return "bg-gray-300 text-gray-800 hover:bg-gray-200"; // Default gray
    }
  };

  return (
    <div className="bg-white rounded-lg border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-4 mb-4">
          <h2 className="text-xl font-semibold">SMS Details</h2>

          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/InstantSMS")}
            className="px-4 py-2 text-primary-600 hover:bg-gray-50 border border-gray-300 rounded-lg sm:w-auto w-full transition-colors duration-200 dark:text-primary-300 dark:border-gray-600 flex items-center justify-center"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Message
              </h1>
              <Badge
                className={`px-4 py-2 rounded-md ${statusStyles(
                  sms.status as string
                )}`}
              >
                {sms.status as string}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Created by {sms.created_by || "Unknown"} on{" "}
              {new Date(sms.sent_at ?? Date.now()).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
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

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-xl">SMS Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <DetailItem
                  label="SMS Status"
                  value={sms.status}
                  icon={
                    sms.status === "completed" ? (
                      <CheckIcon className="text-green-500" />
                    ) : sms.status === "failed" ? (
                      <XIcon />
                    ) : (
                      <ClockIcon />
                    )
                  }
                />
                <DetailItem label="Message" value={sms.message} />
                <DetailItem
                  label="Sent At"
                  value={
                    sms.sent_at
                      ? new Date(sms.sent_at).toLocaleString()
                      : "Not available"
                  }
                />
                <DetailItem
                  label="Created By"
                  value={sms.created_by}
                  icon={<User className="h-5 w-5 text-gray-400" />}
                />
                <DetailItem label="Recipient Type" value={sms.recipient_type} />
                <DetailItem
                  label="Total Recipients"
                  value={sms.total_recipients}
                />
                <DetailItem
                  label="Completed Recipients"
                  value={sms.completed_recipients}
                />
                <DetailItem
                  label="Failed Recipients"
                  value={sms.failed_recipients}
                />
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
                        to Recipient
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Preview
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                      {sms.message}
                    </p>
                    <div className="text-xs text-gray-500 mt-2 text-right">
                      {new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Character Count:</span>
                    <span className="font-medium">
                      {sms.message.length || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Message Parts:</span>
                    <span className="font-medium">
                      {Math.ceil((sms.message.length || 0) / 160)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="recipients">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Recipients</CardTitle>
              <CardDescription>
                {" "}
                Total recipients: {sms.total_recipients}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {(sms.recipient_type === "groups" &&
                Array.isArray(sms.groups) &&
                sms.groups.length > 0) ||
              (sms.recipient_type === "contacts" &&
                Array.isArray(sms.contacts) &&
                sms.contacts.length > 0) ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Phone Number</TableHead>
                      <TableHead>Email</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sms.recipient_type === "groups"
                      ? sms.groups?.flatMap((group) =>
                          group.contacts?.map((contact) => (
                            <TableRow key={contact.id}>
                              <TableCell>{contact.full_name}</TableCell>
                              <TableCell>{contact.phone_number}</TableCell>
                              <TableCell>{contact.email}</TableCell>
                            </TableRow>
                          ))
                        )
                      : sms.contacts?.map((contact) => (
                          <TableRow key={contact.id}>
                            <TableCell>{contact.full_name}</TableCell>
                            <TableCell>{contact.phone_number}</TableCell>
                            <TableCell>{contact.email}</TableCell>
                          </TableRow>
                        ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content">
          <Card>
            <CardHeader>
            <CardTitle className="text-xl">SMS Message </CardTitle>
            </CardHeader>
            <CardContent>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700">
                    <pre className="whitespace-pre-wrap text-sm text-gray-900 dark:text-gray-100 font-mono">
                      {sms.message}
                    </pre>
                  </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="files">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Attachments</CardTitle>
               <CardDescription>
                              Files uploaded for this campaign
                            </CardDescription>
            </CardHeader>
            <CardContent>
              <p>No files attached.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* <Card className="p-6 mt-4 shadow-md">
        <CardContent>
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Message</h2>
            <p className="text-gray-700">{sms.message}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <Badge>{sms.status}</Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500">Sent At</p>
                <p>{sms.sent_at || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Recipients</p>
                <p>{sms.total_recipients ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p>{sms.completed_recipients ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Failed</p>
                <p>{sms.failed_recipients ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created By</p>
                <p>{sms.created_by || "N/A"}</p>
              </div>
            </div>

            {(sms.contacts && sms.contacts.length > 0) && (
              <div className="mt-6">
                <h3 className="font-semibold">Individual Contacts</h3>
                <ul className="list-disc list-inside">
                  {sms.contacts.map((contact, idx) => (
                    <li key={idx}>{contact.full_name} - {contact.phone_number}</li>
                  ))}
                </ul>
              </div>
            )}

            {(sms.groups && sms.groups.length > 0) && (
              <div className="mt-6">
                <h3 className="font-semibold">Groups</h3>
                <ul className="list-disc list-inside">
                  {sms.groups.map((group, idx) => (
                    <li key={idx}>{group.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card> */}
    </div>
  );
}
