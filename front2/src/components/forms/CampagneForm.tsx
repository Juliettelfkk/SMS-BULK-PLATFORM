import React, { useState, useEffect, useCallback, useRef } from "react";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Campagne, CampagneType } from "@/types/campagne";
import { useToast } from "@/hooks/use-toast";
import { Template } from "@/types/templateType";
import { ChevronDown, Upload, X, Clock, Calendar, FileSpreadsheet, FileText, Users } from "lucide-react";
import CampaignContactAssignment from "../campaign_components/CampaignContactAssignment";
import CampaignGroupAssignment from "../campaign_components/CampaignGroupAssignment";

interface CampagneFormProps {
  campagne?: Campagne;
  closeModal: () => void;
  onSubmit: (campagneData: Campagne) => Promise<void>;
  error: string;
  successMessage: string;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setSuccessMessage: React.Dispatch<React.SetStateAction<string>>;
  templates: Template[];
  types: CampagneType[];
}

export default function CampagneForm({
  campagne,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
  templates,
  types,
}: CampagneFormProps) {
  const [formData, setFormData] = useState<Campagne>({
    name: campagne?.name || "",
    description: campagne?.description || "",
    template_id: campagne?.template_id,
    type_id: campagne?.type_id,
    status: campagne?.status || "active",
    execution_status: campagne?.execution_status || "draft",
    scheduled_at: campagne?.scheduled_at || "",
    schedule_type: campagne?.schedule_type || "date",
    cron_expression: campagne?.cron_expression || "",
    contacts: campagne?.contacts || [],
    contact_groups: campagne?.contact_groups || [],
  });

  const [loading, setLoading] = useState(false);
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isTemplateDropdownOpen, setIsTemplateDropdownOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<
    "contact" | "group" | "file" | ""
  >(campagne?.contacts?.length ? "contact" : campagne?.contact_groups?.length ? "group" : "");
  const [contactFiles, setContactFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (campagne?.scheduled_at) {
      const formattedDate = new Date(campagne.scheduled_at)
        .toISOString()
        .slice(0, 16); // Converts to YYYY-MM-DDTHH:MM format

      setFormData((prev) => ({
        ...prev,
        scheduled_at: formattedDate,
      }));
    }
  }, [campagne]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    // Validate the form
    if (!formData.name) {
      setError("Campaign name is required");
      setLoading(false);
      return;
    }

    if (!formData.type_id) {
      setError("Campaign type is required");
      setLoading(false);
      return;
    }

    // Validate contacts selection
    if (
      selectedOption === "contact" && (!formData.contacts || formData.contacts.length === 0) ||
      selectedOption === "group" && (!formData.contact_groups || formData.contact_groups.length === 0) ||
      selectedOption === "file" && contactFiles.length === 0 ||
      selectedOption === ""
    ) {
      setError("Contact list is required. Please select contacts, groups, or upload a file.");
      setLoading(false);
      return;
    }

    // Validate scheduling
    if (formData.schedule_type === "date" && formData.scheduled_at) {
      const scheduledDate = new Date(formData.scheduled_at);
      const now = new Date();

      if (scheduledDate <= now) {
        setError("Scheduled date must be in the future");
        setLoading(false);
        return;
      }
    } else if (formData.schedule_type === "cron" && !formData.cron_expression) {
      setError("Please provide a cron expression for recurring schedule");
      setLoading(false);
      return;
    }

    // Create FormData for file upload
    const submissionData = { ...formData };
    
    try {
      // If contacts are being assigned via file upload
      if (selectedOption === "file" && contactFiles.length > 0) {
        // THIS IS THE KEY CHANGE - add the files to the submission data
        submissionData.contact_files = contactFiles;
        
        // Now just submit with the files included - the service will handle this correctly
        await onSubmit(submissionData);
      } else {
        // Regular submission without files
        await onSubmit(submissionData);
      }
    } catch (error: any) {
      console.error("Error response:", error.response?.data);

      // Handle different types of error responses
      if (error.response?.data?.errors) {
        // API validation errors
        const errorMessages = Object.entries(error.response.data.errors)
          .map(([field, messages]: [string, any]) => {
            return Array.isArray(messages) ? messages[0] : messages;
          })
          .join(", ");
        setError(errorMessages);
      } else if (error.response?.data?.message) {
        // Direct error message from API
        setError(error.response.data.message);
      } else if (error.message) {
        // Regular error object
        setError(error.message);
      } else {
        // Fallback error message
        setError("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const onContactsSelected = useCallback((selectedIds: number[]) => {
    setFormData((prev) => ({
      ...prev,
      contacts: selectedIds,
    }));
  }, []);

  const onGroupsSelected = useCallback((selectedIds: number[]) => {
    setFormData((prev) => ({
      ...prev,
      contact_groups: selectedIds,
    }));
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: File[] = [];
      let invalidFiles = 0;
      
      // Convert FileList to array and filter valid files
      Array.from(e.target.files).forEach(file => {
        if (file.type === "text/csv" || 
            file.type === "application/vnd.ms-excel" || 
            file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
          newFiles.push(file);
        } else {
          invalidFiles++;
        }
      });
      
      if (newFiles.length > 0) {
        setContactFiles(prev => [...prev, ...newFiles]);
        toast({
          description: `${newFiles.length} file(s) added successfully`,
          className: "bg-green-500 text-white",
        });
      }
      
      if (invalidFiles > 0) {
        toast({
          title: "Invalid file format",
          description: `${invalidFiles} file(s) were skipped. Only CSV or Excel files are accepted.`,
          variant: "destructive",
          className: "bg-red-500 text-white",
        });
      }
    }
  };
  
  const removeFile = (index: number) => {
    setContactFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Get template name for preview
  const getTemplateName = () => {
    if (!formData.template_id) return "No template";
    const template = templates.find(t => t.id === formData.template_id);
    return template ? template.name : "No template";
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden outline-none focus:outline-none bg-black bg-opacity-50"
      onClick={closeModal}
    >
      <div
        className="relative w-full max-w-4xl mx-auto my-6 h-[calc(100vh-3rem)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex flex-col w-full bg-white border-0 rounded-lg shadow-lg outline-none focus:outline-none max-h-[90vh]">
          <div className="flex items-start justify-between p-5 border-b border-solid rounded-t border-blueGray-200">
            <h3 className="text-xl font-semibold">
              {campagne ? "Edit Campaign" : "Create Campaign"}{" "}
            </h3>
            <button
              className="float-right p-1 ml-auto bg-transparent border-0 text-black opacity-50 text-2xl leading-none font-semibold outline-none focus:outline-none"
              onClick={closeModal}
            >
              ×
            </button>
          </div>

          <div className="relative p-6 flex-auto max-h-[70vh] overflow-y-auto scrollable-hidden">
            {error && (
              <div className="bg-red-100 text-red-800 p-2 rounded-md mb-4">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="bg-green-100 text-green-800 p-2 rounded-md mb-4">
                {successMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left column - Form fields */}
              <div className="space-y-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Campaign Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                      className="mt-1"
                      placeholder="Enter campaign name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="type">Campaign Type</Label>
                    <div className="relative">
                      <div
                        className="flex items-center justify-between border rounded-md p-2 cursor-pointer"
                        onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
                      >
                        <span>
                          {types.find((t) => t.id === formData.type_id)?.name ||
                            "No type selected"}
                        </span>
                        <ChevronDown className="w-4 h-4" />
                      </div>
                      
                      {isTypeDropdownOpen && (
                        <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg top-full">
                          <div className="max-h-[200px] overflow-y-auto scrollable-hidden">
                            {types.map((type) => (
                              <div
                                key={type.id}
                                className={`p-2 cursor-pointer hover:bg-gray-100 ${
                                  formData.type_id === type.id ? "bg-blue-50" : ""
                                }`}
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    type_id: type.id
                                  });
                                  setIsTypeDropdownOpen(false);
                                }}
                              >
                                <input
                                  type="radio"
                                  checked={formData.type_id === type.id}
                                  readOnly
                                  className="mr-2 accent-blue-600"
                                />
                                {type.name}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Template (Optional)</Label>
                    <div className="relative">
                      <div
                        className="flex items-center justify-between border rounded-md p-2 cursor-pointer"
                        onClick={() => setIsTemplateDropdownOpen(!isTemplateDropdownOpen)}
                      >
                        <span>
                          {templates.find((t) => t.id === formData.template_id)
                            ?.name || "No template"}
                        </span>
                        <ChevronDown className="w-4 h-4" />
                      </div>

                      {isTemplateDropdownOpen && (
                        <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg top-full">
                          <div className="p-2">
                            {/* Clear Selection option */}
                            <div
                              className="p-2 text-sm cursor-pointer text-red-600 hover:bg-gray-100"
                              onClick={() => {
                                setFormData({
                                  ...formData,
                                  template_id: undefined,
                                });
                                setIsTemplateDropdownOpen(false);
                              }}
                            >
                              No template
                            </div>

                            <div className="max-h-[200px] overflow-y-auto scrollable-hidden">
                              {templates.map((template) => (
                                <div
                                  key={template.id}
                                  className={`p-2 cursor-pointer hover:bg-gray-100 ${
                                    formData.template_id === template.id
                                      ? "bg-blue-50"
                                      : ""
                                  }`}
                                  onClick={() => {
                                    setFormData({
                                      ...formData,
                                      template_id: template.id,
                                    });
                                    setIsTemplateDropdownOpen(false);
                                  }}
                                >
                                  <input
                                    type="radio"
                                    checked={formData.template_id === template.id}
                                    readOnly
                                    className="mr-2 accent-blue-600"
                                  />
                                  {template.name}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      You can select a template now or compose a message later in the campaign view.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Schedule Type</Label>
                    <div className="flex space-x-4 mt-1">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="date-schedule"
                          name="schedule-type"
                          value="date"
                          checked={formData.schedule_type === "date"}
                          onChange={() => setFormData({...formData, schedule_type: "date"})}
                          className="accent-blue-600"
                        />
                        <Label htmlFor="date-schedule" className="cursor-pointer">One-time</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="cron-schedule"
                          name="schedule-type"
                          value="cron"
                          checked={formData.schedule_type === "cron"}
                          onChange={() => setFormData({...formData, schedule_type: "cron"})}
                          className="accent-blue-600"
                        />
                        <Label htmlFor="cron-schedule" className="cursor-pointer">Recurring</Label>
                      </div>
                    </div>
                  </div>

                  {formData.schedule_type === "date" ? (
                    <div>
                      <Label htmlFor="scheduled_at" className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> Schedule Date & Time
                      </Label>
                      <Input
                        id="scheduled_at"
                        type="datetime-local"
                        value={formData.scheduled_at}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            scheduled_at: e.target.value,
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                  ) : (
                    <div>
                      <Label htmlFor="cron_expression" className="flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Cron Expression
                      </Label>
                      <Input
                        id="cron_expression"
                        value={formData.cron_expression}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            cron_expression: e.target.value,
                          })
                        }
                        placeholder="*/10 * * * *"
                        className="mt-1"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Format: minute hour day-of-month month day-of-week
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-base font-medium">Recipients (Required)</Label>
                    <Select
                      value={selectedOption}
                      onValueChange={(value) =>
                        setSelectedOption(value as "contact" | "group" | "file")
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select assignment method" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem
                          className="hover:bg-blue-600 hover:text-white hover:cursor-pointer"
                          value="contact"
                        >
                          Assign by Contact
                        </SelectItem>
                        <SelectItem
                          className="hover:bg-blue-600 hover:text-white hover:cursor-pointer"
                          value="group"
                        >
                          Assign by Group
                        </SelectItem>
                        <SelectItem
                          className="hover:bg-blue-600 hover:text-white hover:cursor-pointer"
                          value="file"
                        >
                          Upload Contact File
                        </SelectItem>
                      </SelectContent>
                    </Select>

                    {selectedOption === "contact" && (
                      <CampaignContactAssignment
                        campaignId={campagne?.id}
                        onContactsSelected={onContactsSelected}
                      />
                    )}

                    {selectedOption === "group" && (
                      <CampaignGroupAssignment
                        campaignId={campagne?.id}
                        onGroupsSelected={onGroupsSelected}
                      />
                    )}

                    {selectedOption === "file" && (
                      <div className="mt-4 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          accept=".csv,.xlsx,.xls"
                          multiple
                          className="hidden"
                        />
                        
                        {contactFiles.length > 0 ? (
                          <div className="space-y-2">
                            <div className="text-sm font-medium text-gray-700 mb-2">
                              {contactFiles.length} file(s) selected:
                            </div>
                            <div className="max-h-48 overflow-y-auto border rounded-md bg-white">
                              {contactFiles.map((file, index) => (
                                <div key={index} className="flex items-center justify-between p-2 border-b last:border-b-0">
                                  <div className="flex items-center gap-2">
                                    <FileSpreadsheet className="w-4 h-4 text-green-600" />
                                    <span className="font-medium text-sm">{file.name}</span>
                                    <span className="text-xs text-gray-500">
                                      {(file.size / 1024).toFixed(1)} KB
                                    </span>
                                  </div>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => removeFile(index)}
                                    className="p-1 h-6 w-6 rounded-full"
                                  >
                                    <X className="w-3 h-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                            <div className="flex justify-center gap-2 mt-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => fileInputRef.current?.click()}
                                className="text-blue-600 border-blue-600"
                              >
                                Add More Files
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setContactFiles([])}
                                className="text-red-600 border-red-600"
                              >
                                <X className="w-4 h-4 mr-1" />
                                Remove All
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <FileSpreadsheet className="w-12 h-12 mx-auto text-gray-400" />
                            <p className="mt-2 text-sm font-medium text-gray-900">
                              Upload CSV or Excel files with contacts
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              Files should include name, phone number, and any variables needed for your template
                            </p>
                            <Button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="mt-4"
                            >
                              <Upload className="w-4 h-4 mr-2" />
                              Select Files
                            </Button>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={closeModal}
                      disabled={loading}
                      className="hover:bg-gray-100"
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="text-white">
                      {loading ? "Saving..." : campagne ? "Update" : "Create"}
                    </Button>
                  </div>
                </form>
              </div>

              {/* Right column - Preview */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h3 className="text-lg font-medium mb-4 text-gray-800">Campaign Summary</h3>
                
                <div className="space-y-6">
                  {/* Campaign Info */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Name:</span>
                      <span className="text-gray-700">{formData.name || "Untitled Campaign"}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Type:</span>
                      <span className="text-gray-700">
                        {types.find(t => t.id === formData.type_id)?.name || "Not selected"}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Template:</span>
                      <span className="text-gray-700">{getTemplateName()}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Schedule:</span>
                      <span className="text-gray-700">
                        {formData.schedule_type === "date" ? (
                          formData.scheduled_at ? new Date(formData.scheduled_at).toLocaleString() : "Not scheduled"
                        ) : (
                          `Recurring: ${formData.cron_expression || "Not configured"}`
                        )}
                      </span>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-200 pt-3">
                    <h4 className="font-medium mb-2">Recipients</h4>
                    
                    {selectedOption === "contact" && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <Users className="w-4 h-4" />
                        <span>
                          {formData.contacts && formData.contacts.length > 0 
                            ? `${formData.contacts.length} contacts selected` 
                            : "No contacts selected"}
                        </span>
                      </div>
                    )}
                    
                    {selectedOption === "group" && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <Users className="w-4 h-4" />
                        <span>
                          {formData.contact_groups && formData.contact_groups.length > 0 
                            ? `${formData.contact_groups.length} groups selected` 
                            : "No groups selected"}
                        </span>
                      </div>
                    )}
                    
                    {selectedOption === "file" && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <FileSpreadsheet className="w-4 h-4" />
                        <span>
                          {contactFiles.length > 0
                            ? `${contactFiles.length} file(s) selected` 
                            : "No files selected"}
                        </span>
                      </div>
                    )}
                    
                    {selectedOption === "" && (
                      <div className="text-amber-600 flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>Please select a recipient method</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="border-t border-gray-200 pt-3">
                    <h4 className="font-medium mb-2">Important Notes</h4>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li className="flex items-start gap-2">
                        <span className="text-blue-500 font-bold mt-0.5">•</span>
                        <span>Contact list is required to create a campaign</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-blue-500 font-bold mt-0.5">•</span>
                        <span>Template selection is optional</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-blue-500 font-bold mt-0.5">•</span>
                        <span>You can compose or edit your message after creating the campaign</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}