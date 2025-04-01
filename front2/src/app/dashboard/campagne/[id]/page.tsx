"use client";
import { useEffect, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import { Campagne, CampagneType } from "@/types/campagne";
import campagneService from "@/services/api/campagneService";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Calendar,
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
} from "lucide-react";
import DeleteModal from "@/components/forms/DeleteModal";
import CampagneForm from "@/components/forms/CampagneForm";
import { useTemplates } from "@/hooks/useTemplates";
import { useTypes } from "@/hooks/useTypes";
import { DetailItem } from "@/components/ui/DetailItem";
import ContactFilesComponent from "@/components/campaign_components/ContactFilesComponent";
import CampagneNotFound from "./not-found";
import { Contact } from "@/types/types";
import cronstrue from "cronstrue";

export default function CampaignDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [campagne, setCampagne] = useState<Campagne | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const { templates } = useTemplates();
  const { types } = useTypes();
  const fetchCampagne = async () => {
    setLoading(true);
    try {
      const response = await campagneService.getCampagneById(Number(id));
      setCampagne(response);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch campagne details",
        variant: "destructive",
        className: "bg-red-500 text-white",
      });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (id) {
      fetchCampagne();
    }
  }, [id]);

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
        description: "Campagne deleted successfully",
        className: "bg-green-500 text-white",
      });
      router.push("/dashboard/campagne");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete campagne",
        variant: "destructive",
        className: "bg-red-500 text-white",
      });
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  const handleFormSubmit = async (campagneData: Campagne) => {
    try {
      await campagneService.updateCampagne(Number(id), campagneData);
      toast({
        description: "Campagne updated successfully",
        className: "bg-green-500 text-white",
      });
      setSuccessMessage("Campagne updated successfully");
      setIsEditModalOpen(false);
      fetchCampagne();
    } catch (error: any) {
      setError(error.message || "Failed to update campagne");
    }
  };

  let displayText = "Not scheduled";

  if (campagne?.schedule_type === "cron" && campagne.cron_expression) {
    displayText = cronstrue.toString(campagne.cron_expression);
  } else if (campagne?.scheduled_at) {
    displayText = new Date(campagne.scheduled_at).toLocaleString();
  }
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }
  if (!campagne) {
    return CampagneNotFound();
  }
  return (
    <div className="bg-white rounded-lg border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
      {/* Top section */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center w-full gap-4 mb-6">
        {/* Back Button: Stays at the top on small screens */}
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/campagne")}
          className="px-4 py-2 text-primary-600 hover:bg-gray-50 border border-gray-300 rounded-lg w-full sm:w-fit transition-colors duration-200 dark:text-primary-300 dark:border-gray-600"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        {/* Buttons: Wrap nicely on small screens */}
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
          <Button className="bg-green-500 hover:bg-green-600 text-white px-6 shadow-sm transition-colors duration-200 dark:bg-green-600 dark:hover:bg-green-700">
            <Send className="h-4 w-4 mr-2" />
          </Button>
        </div>
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-2 md:grid-rows-[auto_1fr]">
        {/* Main Details Card */}
        <Card className="p-6 border border-gray-200 dark:border-gray-700">
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-4">
              <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {campagne.name}
              </h1>
              <Badge
                className={`${
                  campagne?.status === "active"
                    ? "bg-green-200 text-green-800 hover:bg-green-300"
                    : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                } px-3 py-1 rounded-full text-sm font-medium`}
              >
                {campagne?.status
                  ? campagne.status.charAt(0).toUpperCase() +
                    campagne.status.slice(1)
                  : "Unknown"}
              </Badge>
            </div>

            <div className="space-y-4">
              <DetailItem
                label="Campaign Type"
                value={campagne.type?.name || "—"}
                icon={<Tag className="h-5 w-5 text-gray-400" />}
              />
              <DetailItem
                label="Message"
                value={campagne.description || "No description provided"}
                icon={<FileText className="h-5 w-5 text-gray-400" />}
              />
              <DetailItem
                label="Template"
                value={campagne.template?.name || "—"}
                icon={<LayoutTemplate className="h-5 w-5 text-gray-400" />}
              />
              <div className="grid grid-cols-2 gap-4">
                <DetailItem
                  label="Created By"
                  value={campagne.creator?.name}
                  icon={<User className="h-5 w-5 text-gray-400" />}
                />

                <DetailItem
                  label="Created At"
                  value={
                    campagne.created_at
                      ? new Date(campagne.created_at).toLocaleDateString()
                      : "Unknown"
                  }
                  icon={<Calendar className="h-5 w-5 text-gray-400" />}
                />
              </div>
              <DetailItem
                label="Schedule"
                value={displayText}
                icon={<Clock className="h-5 w-5 text-gray-400" />}
              />
            </div>
          </div>
        </Card>
        <Card className="p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex flex-col space-y-4">
            <h3 className="text-lg font-medium">Message Preview</h3>

            <div className="flex flex-col max-w-xs">
              {/* SMS Message Bubble */}
              <div className="relative bg-gray-100 dark:bg-gray-800 p-4 rounded-xl rounded-tl-none shadow-sm">
                {campagne?.description ? (
                  <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                    {campagne.description}
                  </p>
                ) : campagne?.template?.content ? (
                  <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                    {campagne.template.content}
                  </p>
                ) : (
                  <p className="text-sm text-gray-400 italic">
                    No message content available
                  </p>
                )}

                {/* Time stamp */}
                <div className="text-xs text-gray-500 mt-1 text-right">
                  {new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          </div>
        </Card>
        <Card className="p-6 border border-gray-200 dark:border-gray-700 col-span-2">
          <CardTitle className="text-lg font-semibold mb-4">
            Contact Files
          </CardTitle>
          <CardContent>
            {/* Display files from the campaign */}
            {campagne.contact_files ? (
              <ContactFilesComponent
                files={uploadedFiles.map(
                  (file: { name: any; type: any; size: any }) => ({
                    id: Date.now(), // Temporary ID
                    name: file.name,
                    original_filename: file.name,
                    type: file.type || "unknown",
                    mime_type: file.type,
                    size: file.size,
                    total_contacts: 0, // Default value
                    imported_count: 0, // Default value
                    error_message: null,
                    download_url: "", // Provide URL if available
                    user_id: 0, // Default or get from context
                    created_at: new Date().toISOString(),
                  })
                )}
                campaignId={Number(campagne.id)}
                onFileDeleted={fetchCampagne} // Refresh campaign data when a file is deleted
                showDeleteButton={true}
              />
            ) : (
              <div className="text-center py-6 text-gray-500">
                No contact files available
              </div>
            )}

            {/* File upload button for adding new files */}
            <div className="mt-4 flex justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  // You could create a file upload modal here or use an input
                  const input = document.createElement("input");
                  input.type = "file";
                  input.multiple = true;
                  input.accept = ".csv,.xlsx,.xls";
                  input.onchange = async (e) => {
                    const files = (e.target as HTMLInputElement).files;
                    if (files && files.length > 0) {
                      try {
                        await campagneService.uploadContactFiles(
                          Number(campagne.id),
                          Array.from(files)
                        );
                        toast({
                          description: `${files.length} file(s) uploaded successfully`,
                          className: "bg-green-500 text-white",
                        });
                        fetchCampagne(); // Refresh data
                      } catch (error) {
                        toast({
                          title: "Upload Error",
                          description: "Failed to upload files",
                          variant: "destructive",
                          className: "bg-red-500 text-white",
                        });
                      }
                    }
                  };
                  input.click();
                }}
                className="text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Files
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card className="p-6 border border-gray-200 dark:border-gray-700 col-span-2">
          <Tabs defaultValue="template" className="w-full">
            <TabsList>
              <TabsTrigger value="template">Template Content</TabsTrigger>
              <TabsTrigger value="contacts">Recipients</TabsTrigger>
            </TabsList>
            <TabsContent
              value="template"
              className="p-4 border rounded-md mt-2"
            >
              {campagne.template ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">
                      Template Type
                    </h3>
                    <Badge variant="outline">{campagne.template.type}</Badge>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">
                      Language
                    </h3>
                    <Badge variant="outline">
                      {campagne.template.language}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">
                      Content
                    </h3>
                    <div className="p-4 border rounded-md bg-gray-50 whitespace-pre-wrap">
                      {campagne.template.content} <br />
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 italic">
                  No template assigned to this campaign
                </p>
              )}
            </TabsContent>
            <TabsContent
              value="contacts"
              className="p-4 border rounded-md mt-2"
            >
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-500">
                  Total Recipients: {campagne.contacts?.length || 0}
                </h3>

                {campagne.contacts && campagne.contacts.length > 0 ? (
                  <div className="rounded-md border overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Name
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Contact
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            address
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {campagne.contacts.map((contact: Contact) => (
                          <tr key={contact.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {contact.full_name ||
                                  contact.email ||
                                  "No name"}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {contact.phone_number}
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {contact.address || "No address"}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center p-6 rounded-lg bg-gray-50">
                    <Users className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                    <span className="text-gray-500 italic">
                      No contacts assigned to this campaign
                    </span>
                    <Button variant="outline" size="sm" className="mt-4">
                      Add Contacts
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </Card>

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
    </div>
  );
}
