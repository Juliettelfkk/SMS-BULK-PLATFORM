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
import {
  ChevronDown,
  Upload,
  X,
  Clock,
  Calendar,
  FileSpreadsheet,
  AlertCircle,
  Check,
  Info,
} from "lucide-react";
import CampaignContactAssignment from "../campaign_components/CampaignContactAssignment";
import CampaignGroupAssignment from "../campaign_components/CampaignGroupAssignment";
import CampaignSummary from "../campaign_components/CampaignSummary";
import cronstrue from "cronstrue";
import { Contact } from "@/types/types";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { templateApi, TemplateVariable } from "@/services/api/template";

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
    content: campagne?.content || "",
    template_id: campagne?.template_id,
    type_id: campagne?.type_id,
    status: campagne?.status || "inactive",
    scheduled_at: campagne?.scheduled_at || "",
    schedule_type: campagne?.schedule_type || "date",
    cron_expression: campagne?.cron_expression || "",
    contacts: campagne?.contacts?.map((c) => (c as Contact).id).filter((id) => id !== undefined) || [],
    contact_groups: campagne?.contact_groups || [],
    contact_files: [],
  });
  const [cronHuman, setCronHuman] = useState("");
  const [loading, setLoading] = useState(false);
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isTemplateDropdownOpen, setIsTemplateDropdownOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<
    "contact" | "group" | "file" | ""
  >(
    campagne?.contacts?.length
      ? "contact"
      : campagne?.contact_groups?.length
      ? "group"
      : ""
  );
  const [contactFiles, setContactFiles] = useState<File[]>([]);
  const [fileHeaders, setFileHeaders] = useState<string[]>([]);
  const [standardVariables, setStandardVariables] = useState<TemplateVariable[]>([]);
  const [nonStandardFileHeaders, setNonStandardFileHeaders] = useState<string[]>([]);
  const [templateVariables, setTemplateVariables] = useState<string[]>([]);
  const [validationMessage, setValidationMessage] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Fetch standard variables on component mount
  useEffect(() => {
    const fetchStandardVariables = async () => {
      try {
        const response = await templateApi.getStandardVariables();
        setStandardVariables(response.data);
      } catch (error) {
        console.error("Failed to fetch standard variables:", error);
        toast({
          title: "Error",
          className: "bg-red-500 text-white",
          description: "Failed to load standard variables",
          variant: "destructive",
        });
      }
    };

    fetchStandardVariables();
  }, [toast]);

  // Update selected contacts/groups when campagne changes
  useEffect(() => {
    if (campagne) {
      setFormData((prev) => ({
        ...prev,
        contacts: campagne?.contacts?.map((c) => (c as Contact).id).filter((id) => id !== undefined) || [],
        contact_groups: campagne.contact_groups,
      }));
      setSelectedOption(
        campagne.contacts?.length
          ? "contact"
          : campagne.contact_groups?.length
          ? "group"
          : ""
      );
    }
  }, [campagne]);

  // Update scheduled_at formatting when campagne changes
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

  // Update cronHuman when cron expression changes
  useEffect(() => {
    if (campagne?.cron_expression) {
      try {
        setCronHuman(cronstrue.toString(campagne.cron_expression));
      } catch {
        setCronHuman("Invalid cron expression");
      }
    }
  }, [campagne?.cron_expression]);

  // Handle mutual exclusivity between template and content
  useEffect(() => {
    if (formData.template_id && formData.content) {
      // If template was just selected, clear content
      setFormData(prev => ({
        ...prev,
        content: ""
      }));
    }
  }, [formData.template_id]);

  // Check if template has non-standard variables and validation
  useEffect(() => {
    if (formData.template_id) {
      const selectedTemplate = templates.find((t) => t.id === formData.template_id);
      
      if (selectedTemplate) {
        // Store template variables
        const templateVars = selectedTemplate.variables || [];
        setTemplateVariables(templateVars);
        
        // Check if template has non-standard variables
        const nonStandardVars = templateVars.filter(
          variable => !standardVariables.some(stdVar => stdVar.name === variable)
        );
        
        if (nonStandardVars.length > 0) {
          // If non-standard variables and no file selected
          if (selectedOption !== 'file') {
            setValidationMessage({
              type: 'warning',
              message: `This template uses non-standard variables: ${nonStandardVars.join(', ')}. Please upload contact files with these headers.`
            });
          } else if (contactFiles.length > 0) {
            // Check if all required variables exist in file headers
            const missingVars = nonStandardVars.filter(
              variable => !fileHeaders.includes(variable)
            );
            
            if (missingVars.length > 0) {
              setValidationMessage({
                type: 'error',
                message: `Contact files missing required headers: ${missingVars.join(', ')}`
              });
            } else {
              setValidationMessage({
                type: 'success',
                message: 'Template variables are compatible with contact files'
              });
            }
          }
        } else if (templateVars.length > 0) {
          // Template only has standard variables
          setValidationMessage({
            type: 'info',
            message: 'This template uses only standard variables and can be used with any contact method'
          });
        } else {
          // Static template (no variables)
          setValidationMessage({
            type: 'info',
            message: 'This is a static template with no variables - compatible with any contact method'
          });
        }
      }
    } else if (contactFiles.length > 0 && nonStandardFileHeaders.length > 0 && !formData.content) {
      // No template or content selected but files have non-standard headers
      setValidationMessage({
        type: 'info',
        message: `Files contain non-standard headers. These will be stored but not used with a basic content message.`
      });
    } else if (formData.content && contactFiles.length > 0) {
      // Using content with files - always valid
      setValidationMessage({
        type: 'info',
        message: 'Using custom content with contact files. No template needed.'
      });
    } else {
      // No template or non-standard headers
      setValidationMessage(null);
    }
  }, [formData.template_id, formData.content, templates, standardVariables, selectedOption, fileHeaders, contactFiles.length, nonStandardFileHeaders]);

  // Validate file headers against template variables
  useEffect(() => {
    if (contactFiles.length > 0 && fileHeaders.length > 0) {
      // Check for non-standard headers
      const nonStandardHeaders = fileHeaders.filter(
        header => !standardVariables.some(stdVar => stdVar.name === header)
      );
      
      setNonStandardFileHeaders(nonStandardHeaders);
      
      if (nonStandardHeaders.length > 0) {
        // If file has non-standard headers and no template selected and no content
        if (!formData.template_id && !formData.content) {
          setValidationMessage({
            type: 'info',
            message: `Files contain non-standard headers: ${nonStandardHeaders.join(', ')}. These will be stored but not used without a compatible template.`
          });
        } else if (formData.template_id) {
          // Check if template has variables not in the combined headers
          const templateNonStandardVars = templateVariables.filter(
            variable => !standardVariables.some(stdVar => stdVar.name === variable)
          );
          
          const incompatibleVars = templateNonStandardVars.filter(
            variable => !fileHeaders.includes(variable)
          );
          
          if (incompatibleVars.length > 0) {
            setValidationMessage({
              type: 'error',
              message: `Contact files missing headers required by template: ${incompatibleVars.join(', ')}`
            });
          } else if (templateNonStandardVars.length > 0) {
            setValidationMessage({
              type: 'success',
              message: 'Template is compatible with your contact files'
            });
          }
        } else if (formData.content) {
          // Using content with files that have non-standard headers
          setValidationMessage({
            type: 'info',
            message: 'Using custom content with contact files. Non-standard headers will be stored but not used.'
          });
        }
      }
    }
  }, [fileHeaders, standardVariables, formData.template_id, formData.content, templateVariables, contactFiles.length]);

  // Parse CSV or Excel file to extract headers
  const parseFileHeaders = async (file: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const result = e.target?.result;
        if (!result) {
          reject("Failed to read file");
          return;
        }
        
        try {
          if (file.name.endsWith('.csv')) {
            // Parse CSV
            Papa.parse(result as string, {
              header: true,
              preview: 1,
              complete: (results) => {
                if (results.meta && results.meta.fields) {
                  resolve(results.meta.fields);
                } else {
                  reject("Failed to parse CSV headers");
                }
              },
              error: (error) => {
                reject(`CSV parsing error: ${error.message}`);
              }
            });
          } else {
            // Parse Excel
            const data = new Uint8Array(result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet);
            
            if (jsonData.length > 0) {
              resolve(Object.keys(jsonData[0]));
            } else {
              reject("Excel file is empty or has no headers");
            }
          }
        } catch (error) {
          reject(`Error parsing file: ${error}`);
        }
      };
      
      reader.onerror = () => {
        reject("FileReader error");
      };
      
      if (file.name.endsWith('.csv')) {
        reader.readAsText(file);
      } else {
        reader.readAsArrayBuffer(file);
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    console.log("FormData before submission:", formData);

    // Validate template and content
    if(formData.content && formData.template_id){
      setError("Please select either template content or campaign content, not both.");
      setLoading(false);
      return;
    }

    // Validate either template or content is provided
    if(!formData.content && !formData.template_id){
      setError("Either campaign content or a template must be provided.");
      setLoading(false);
      return;
    }

    // Basic form validation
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

    // Validate template and file compatibility only when using a template with non-standard variables
    if (formData.template_id) {
      const template = templates.find(t => t.id === formData.template_id);
      if (template && template.variables) {
        const nonStandardVars = template.variables.filter(
          variable => !standardVariables.some(stdVar => stdVar.name === variable)
        );
        
        if (nonStandardVars.length > 0 && selectedOption !== 'file') {
          setError("This template requires contact files. Please upload files with the required headers.");
          setLoading(false);
          return;
        }
        
        if (nonStandardVars.length > 0 && selectedOption === 'file') {
          const missingVars = nonStandardVars.filter(
            variable => !fileHeaders.includes(variable)
          );
          
          if (missingVars.length > 0) {
            setError(`Contact files missing headers required by template: ${missingVars.join(', ')}`);
            setLoading(false);
            return;
          }
        }
      }
    }

    // Validate contacts selection
    if (
      (selectedOption === "contact" && formData.contacts?.length === 0) ||
      (selectedOption === "group" && formData.contact_groups?.length === 0) ||
      (selectedOption === "file" && contactFiles.length === 0)
    ) {
      setError("Contact selection is required");
      setLoading(false);
      return;
    }

    // Validate scheduling
    if (formData.schedule_type === "date") {
      if (!formData.scheduled_at) {
        setError("Please select a scheduled date and time");
        setLoading(false);
        return;
      }

      const scheduledDate = new Date(formData.scheduled_at);
      const now = new Date();

      if (scheduledDate <= now) {
        setError("Scheduled date must be in the future");
        setLoading(false);
        return;
      }
    } else {
      if (!formData.cron_expression) {
        setError("Please provide a cron expression");
        setLoading(false);
        return;
      }

      try {
        cronstrue.toString(formData.cron_expression);
      } catch (error) {
        setError("Please enter a valid cron expression");
        setLoading(false);
        return;
      }
    }

    // Create FormData for file upload
    const submissionData = { ...formData };

    try {
      // If contacts are being assigned via file upload
      if (selectedOption === "file" && contactFiles.length > 0) {
        // Add the files to the submission data
        submissionData.contact_files = contactFiles;

        // Now just submit with the files included - the service will handle this correctly
        await onSubmit(submissionData);
      } else {
        // Regular submission without files
        await onSubmit(submissionData);
      }
    } catch (error: any) {
      console.log("Error response:", error.response?.data);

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
    console.log("Selected Contacts in parent:", selectedIds);
    setFormData((prev) => ({
      ...prev,
      contacts: selectedIds,
    }));
  }, []);

  const onGroupsSelected = useCallback((selectedIds: number[]) => {
    console.log("Selected Groups in parent:", selectedIds);
    setFormData((prev) => ({
      ...prev,
      contact_groups: selectedIds,
    }));
  }, []);

  const handleCronChange = (expression: string) => {
    try {
      const humanReadble = cronstrue.toString(expression);
      setCronHuman(humanReadble);

      setFormData((prev) => ({
        ...prev,
        cron_expression: expression,
      }));
      setError(""); // Clear any previous errors
    } catch (error) {
      setCronHuman("Invalid cron expression");
      setError("Please enter a valid cron expression");
    }
  };

  const handleContentChange = (content: string) => {
    // If content is being entered, clear template selection
    if (content && formData.template_id) {
      setFormData({
        ...formData,
        content: content,
        template_id: undefined
      });
    } else {
      setFormData({
        ...formData,
        content: content
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: File[] = [];
      let invalidFiles = 0;
  
      // Convert FileList to array and filter valid files
      Array.from(e.target.files).forEach((file) => {
        if (
          file.type === "text/csv" ||
          file.type === "application/vnd.ms-excel" ||
          file.type ===
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ) {
          newFiles.push(file);
        } else {
          invalidFiles++;
        }
      });
  
      if (newFiles.length > 0) {
        // Process the first file to get headers if this is the first upload
        if (contactFiles.length === 0 && newFiles.length > 0) {
          try {
            const headers = await parseFileHeaders(newFiles[0]);
            setFileHeaders(headers);
            
            // Add the new files to state
            setContactFiles((prev) => [...prev, ...newFiles]);
            
            toast({
              description: `${newFiles.length} file(s) added successfully`,
              className: "bg-green-500 text-white",
            });
            
          } catch (error) {
            toast({
              title: "Error parsing file",
              className: "bg-red-500 text-white",
              description: String(error),
              variant: "destructive",
            });
            
            // Reset the file input to allow re-selection
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
            }
            return;
          }
        } else {
          // If we already have files, validate new files against existing headers
          try {
            const allNewHeaders = [];
            for (const file of newFiles) {
              const newHeaders = await parseFileHeaders(file);
              
              // Store all new headers for later use
              allNewHeaders.push(...newHeaders);
              
              // Only validate against template if using a template with non-standard variables
              if (formData.template_id) {
                const templateNonStandardVars = templateVariables.filter(
                  variable => !standardVariables.some(stdVar => stdVar.name === variable)
                );
                
                // Check if all required variables exist in the new file
                const missingHeaders = templateNonStandardVars.filter(
                  variable => !newHeaders.includes(variable)
                );
                
                if (missingHeaders.length > 0) {
                  toast({
                    title: "Incompatible file",
                    className: "bg-red-500 text-white",
                    description: `File ${file.name} is missing headers required by template: ${missingHeaders.join(', ')}`,
                    variant: "destructive",
                  });
                  
                  // Reset the file input to allow re-selection
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                  return;
                }
              }
            }
            
            // If all files pass validation, add them and update headers
            // Use Set to ensure unique headers
            const uniqueHeaders = [...new Set([...fileHeaders, ...allNewHeaders])];
            setFileHeaders(uniqueHeaders);
            setContactFiles((prev) => [...prev, ...newFiles]);
            
            toast({
              description: `${newFiles.length} file(s) added successfully`,
              className: "bg-green-500 text-white",
            });
          } catch (error) {
            toast({
              title: "Error validating file",
              description: String(error),
              className: "bg-red-500 text-white",
              variant: "destructive",
            });
            
            // Reset the file input to allow re-selection
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
            }
            return;
          }
        }
      }
  
      if (invalidFiles > 0) {
        toast({
          title: "Invalid file format",
          className: "bg-red-500 text-white",
          description: `${invalidFiles} file(s) were skipped. Only CSV or Excel files are accepted.`,
          variant: "destructive",
        });
  
        // Reset the file input to allow re-selection
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };

  const removeFile = (index: number) => {
    setContactFiles((prev) => {
      const newFiles = prev.filter((_, i) => i !== index);
      
      // If removing the last file, clear headers and reset file input
      if (newFiles.length === 0) {
        setFileHeaders([]);
        setNonStandardFileHeaders([]);
        setValidationMessage(null);
        
        // Reset the file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
      
      return newFiles;
    });
  };

  // Get template name for preview
  const getTemplateName = () => {
    if (!formData.template_id) return "No template";
    const template = templates.find((t) => t.id === formData.template_id);
    return template ? template.name : "No template";
  };

  const getTemplateContent = () => {
    if (!formData.template_id) return null;
  
    const template = templates.find((t) => t.id === formData.template_id);
    return template ? template.content : null;
  };

  // Check if template has non-standard variables
  const hasNonStandardVariables = (templateId: number) => {
    const template = templates.find(t => t.id === templateId);
    if (!template || !template.variables) return false;
    
    return template.variables.some(
      variable => !standardVariables.some(stdVar => stdVar.name === variable)
    );
  };

  // Determine if contact/group selection should be disabled
  const isContactSelectionDisabled = formData.template_id && hasNonStandardVariables(formData.template_id);
  const isGroupSelectionDisabled = formData.template_id && hasNonStandardVariables(formData.template_id);
  const isTemplateSelectionRequired = false; // Removed requirement for template with non-standard headers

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

            {validationMessage && (
              <div className={`p-3 rounded-md mb-4 flex items-start gap-2 ${
                validationMessage.type === 'success' ? 'bg-green-100 text-green-800' : 
                validationMessage.type === 'warning' ? 'bg-yellow-100 text-yellow-800' : 
                validationMessage.type === 'info' ? 'bg-blue-100 text-blue-800' :
                'bg-red-100 text-red-800'
              }`}>
                {validationMessage.type === 'success' ? (
                  <Check className="w-5 h-5 mt-0.5" />
                ) : validationMessage.type === 'info' ? (
                  <Info className="w-5 h-5 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 mt-0.5" />
                )}
                <span>{validationMessage.message}</span>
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
                        onClick={() =>
                          setIsTypeDropdownOpen(!isTypeDropdownOpen)
                        }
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
                                  formData.type_id === type.id
                                    ? "bg-blue-50"
                                    : ""
                                }`}
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    type_id: type.id,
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
                    <Label htmlFor="content">
                      Campaign Content {formData.template_id ? "(Disabled when using template)" : ""}
                    </Label>
                    <div className="relative">
                      <textarea
                        id="content"
                        value={formData.content}
                        onChange={(e) => handleContentChange(e.target.value)}
                        className={`w-full px-4 py-3 border border-gray-200 rounded-lg min-h-[150px] font-mono text-sm placeholder:text-gray-400 ${
                          formData.template_id ? "bg-gray-100 opacity-50" : ""
                        }`}
                        placeholder={formData.template_id ? "Content not needed when using template" : "Type your message here..."}
                        disabled={!!formData.template_id}
                      />
                    </div>
                  </div>
                  
                  {/* Status Toggle */}
                  <div className="space-y-2">
                    <Label>Campaign Status</Label>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors
          ${formData.status === "active" ? "bg-green-500" : "bg-gray-300"}`}
                          onClick={() =>
                            setFormData({
                              ...formData,
                              status:
                                formData.status === "active"
                                  ? "inactive"
                                  : "active",
                            })
                          }
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform
          ${formData.status === "active" ? "translate-x-6" : "translate-x-1"}`}
                          />
                        </button>
                        <Label className="cursor-pointer">
                          {formData.status === "active" ? "Active" : "Inactive"}
                        </Label>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {formData.status === "active"
                          ? "Campaign will execute according to schedule"
                          : "Campaign will not execute even if scheduled"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className={isTemplateSelectionRequired ? "font-semibold text-blue-600" : ""}>
                      Template {isTemplateSelectionRequired ? "(Required)" : formData.content ? "(Disabled when using content)" : "(Optional)"}
                    </Label>
                    <div className="relative">
                      <div
                        className={`flex items-center justify-between border rounded-md p-2 cursor-pointer ${
                          isTemplateSelectionRequired ? "border-blue-500" : 
                          formData.content ? "opacity-50 bg-gray-100" : ""
                        }`}
                        onClick={() => {
                          if (!formData.content) {
                            setIsTemplateDropdownOpen(!isTemplateDropdownOpen);
                          }
                        }}
                      >
                        <span>
                          {templates.find((t) => t.id === formData.template_id)
                            ?.name || "No template"}
                        </span>
                        <ChevronDown className="w-4 h-4" />
                      </div>

                      {isTemplateDropdownOpen && !formData.content && (
                        <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg top-full">
                          <div className="p-2">
                            <div
                              className={`p-2 text-sm cursor-pointer text-red-600 hover:bg-gray-100 ${
                                isTemplateSelectionRequired ? "opacity-50 cursor-not-allowed" : ""
                              }`}
                              onClick={() => {
                                if (!isTemplateSelectionRequired) {
                                  setFormData({
                                    ...formData,
                                    template_id: undefined,
                                  });
                                  setIsTemplateDropdownOpen(false);
                                }
                              }}
                            >
                              No template
                            </div>

                            <div className="max-h-[200px] overflow-y-auto scrollable-hidden">
                              {templates.map((template) => {
                                // Check if template has variables that aren't in the file
                                let isCompatible = true;
                                let incompatibleReason = "";
                                
                                if (contactFiles.length > 0 && template.variables) {
                                  const templateNonStandardVars = template.variables.filter(
                                    variable => !standardVariables.some(stdVar => stdVar.name === variable)
                                  );
                                  
                                  const missingVars = templateNonStandardVars.filter(
                                    variable => !fileHeaders.includes(variable)
                                  );
                                  
                                  if (missingVars.length > 0) {
                                    isCompatible = false;
                                    incompatibleReason = `Missing headers: ${missingVars.join(', ')}`;
                                  }
                                }
                                
                                return (
                                  <div
                                    key={template.id}
                                    className={`p-2 cursor-pointer hover:bg-gray-100 ${
                                      formData.template_id === template.id
                                        ? "bg-blue-50"
                                        : ""
                                    } ${
                                      !isCompatible
                                        ? "opacity-70"
                                        : ""
                                    }`}
                                    onClick={() => {
                                      if (isCompatible) {
                                        setFormData({
                                          ...formData,
                                          template_id: template.id,
                                          content: "", // Clear content when template is selected
                                        });
                                        setIsTemplateDropdownOpen(false);
                                      } else {
                                        toast({
                                          title: "Incompatible Template",
                                          className: "bg-red-500 text-white",
                                          description: incompatibleReason,
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <input
                                          type="radio"
                                          checked={formData.template_id === template.id}
                                          readOnly
                                          className="mr-2 accent-blue-600"
                                        />
                                        {template.name}
                                      </div>
                                      <div className="flex items-center gap-1">
                                        {template.type === "static" && (
                                          <span className="text-xs bg-gray-100 text-gray-800 px-2 py-0.5 rounded">
                                            Static
                                          </span>
                                        )}
                                        {template.variables && template.variables.length > 0 && (
                                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                                            {template.variables.length} var{template.variables.length > 1 ? "s" : ""}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    {!isCompatible && (
                                      <div className="text-xs text-red-500 ml-5 mt-1">
                                        {incompatibleReason}
                                      </div>
                                    )}
                                    {template.variables && template.variables.length > 0 && (
                                      <div className="mt-1 ml-5 flex flex-wrap gap-1">
                                        {template.variables.map(variable => (
                                          <span key={variable} className={`text-xs px-1.5 py-0.5 rounded ${
                                            standardVariables.some(stdVar => stdVar.name === variable)
                                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                                              : fileHeaders.includes(variable)
                                                ? "bg-green-50 text-green-700 border border-green-200"
                                                : "bg-gray-50 text-gray-700 border border-gray-200"
                                          }`}>
                                            {variable}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {formData.template_id && templateVariables.length > 0 && (
                      <div className="mt-2 text-sm">
                        <p className="font-medium">Template Variables:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {templateVariables.map(variable => {
                            const isStandard = standardVariables.some(stdVar => stdVar.name === variable);
                            const isInFile = fileHeaders.includes(variable);
                            
                            return (
                              <span key={variable} className={`px-2 py-0.5 rounded text-xs ${
                                isStandard 
                                  ? "bg-blue-100 text-blue-800 border border-blue-200" 
                                  : isInFile
                                    ? "bg-green-100 text-green-800 border border-green-200"
                                    : "bg-yellow-100 text-yellow-800 border border-yellow-200"
                              }`}>
                                {variable}
                                {!isStandard && !isInFile && " ⚠️"}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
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
                          onChange={() =>
                            setFormData({
                              ...formData,
                              schedule_type: "date",
                              cron_expression: "", // Clear cron when switching to date
                            })
                          }
                          className="accent-blue-600"
                        />
                        <Label
                          htmlFor="date-schedule"
                          className="cursor-pointer"
                        >
                          One-time
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="cron-schedule"
                          name="schedule-type"
                          value="cron"
                          checked={formData.schedule_type === "cron"}
                          onChange={() =>
                            setFormData({
                              ...formData,
                              schedule_type: "cron",
                              scheduled_at: "", // Clear date when switching to cron
                            })
                          }
                          className="accent-blue-600"
                        />
                        <Label
                          htmlFor="cron-schedule"
                          className="cursor-pointer"
                        >
                          Recurring
                        </Label>
                      </div>
                    </div>
                  </div>

                  {formData.schedule_type === "date" ? (
                    <div>
                      <Label
                        htmlFor="scheduled_at"
                        className="flex items-center gap-2"
                      >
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
                        min={new Date().toISOString().slice(0, 16)} // Prevent past dates
                      />
                    </div>
                  ) : (
                    <div>
                      <Label
                        htmlFor="cron_expression"
                        className="flex items-center gap-2"
                      >
                        <Clock className="w-4 h-4" /> Cron Expression
                      </Label>
                      <Input
                        id="cron_expression"
                        value={formData.cron_expression}
                        onChange={(e) => handleCronChange(e.target.value)}
                        placeholder="*/10 * * * *"
                        className="mt-1"
                      />
                      <div className="mt-1 text-sm">
                        {cronHuman && (
                          <span
                            className={
                              cronHuman.startsWith("Invalid")
                                ? "text-red-500"
                                : "text-green-600"
                            }
                          >
                            {cronHuman}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Format: minute hour day-of-month month day-of-week
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-base font-medium">
                      Recipients (Required)
                    </Label>
                    <Select
                      value={selectedOption}
                      onValueChange={(value) => {
                        // Only allow changing if template doesn't restrict to file
                        const templateHasNonStdVars = formData.template_id && hasNonStandardVariables(formData.template_id);
                        if ((!templateHasNonStdVars) || value === 'file') {
                          setSelectedOption(value as "contact" | "group" | "file");
                        }
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select assignment method" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem
                          className={`hover:bg-blue-600 hover:text-white ${
                            isContactSelectionDisabled ? "opacity-50 cursor-not-allowed" : "hover:cursor-pointer"
                          }`}
                          value="contact"
                          disabled={isContactSelectionDisabled}
                        >
                          Assign by Contact
                          {isContactSelectionDisabled && (
                            <span className="ml-2 text-xs text-red-500">
                              (Not available with this template)
                            </span>
                          )}
                        </SelectItem>
                        <SelectItem
                          className={`hover:bg-blue-600 hover:text-white ${
                            isGroupSelectionDisabled ? "opacity-50 cursor-not-allowed" : "hover:cursor-pointer"
                          }`}
                          value="group"
                          disabled={isGroupSelectionDisabled}
                        >
                          Assign by Group
                          {isGroupSelectionDisabled && (
                            <span className="ml-2 text-xs text-red-500">
                              (Not available with this template)
                            </span>
                          )}
                        </SelectItem>
                        <SelectItem
                          className="hover:bg-blue-600 hover:text-white hover:cursor-pointer"
                          value="file"
                        >
                          Upload Contact File
                          {isContactSelectionDisabled && (
                            <span className="ml-2 text-xs text-green-500">
                              (Required for this template)
                            </span>
                          )}
                        </SelectItem>
                      </SelectContent>
                    </Select>

                    {selectedOption === "contact" && (
                      <CampaignContactAssignment
                        key={campagne?.id || "new"}
                        campaignId={campagne?.id}
                        onContactsSelected={onContactsSelected}
                        initialSelectedContacts={formData.contacts}
                      />
                    )}
                    {selectedOption === "group" && (
                      <CampaignGroupAssignment
                        key={campagne?.id || "new"}
                        campaignId={campagne?.id}
                        onGroupsSelected={onGroupsSelected}
                        initialSelectedGroups={formData.contact_groups}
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
                                <div
                                  key={index}
                                  className="flex items-center justify-between p-2 border-b last:border-b-0"
                                >
                                  <div className="flex items-center gap-2">
                                    <FileSpreadsheet className="w-4 h-4 text-green-600" />
                                    <span className="font-medium text-sm">
                                      {file.name}
                                    </span>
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
                              Files should include name, phone number, and any
                              variables needed for your template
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
                        
                        {/* Display file headers if available */}
                        {fileHeaders.length > 0 && (
                          <div className="mt-4 text-left">
                            <p className="text-sm font-medium mb-1">Detected Headers:</p>
                            <div className="flex flex-wrap gap-1">
                              {fileHeaders.map(header => {
                                const isStandard = standardVariables.some(stdVar => stdVar.name === header);
                                const isUsedByTemplate = templateVariables.includes(header);
                                
                                return (
                                  <span 
                                    key={header} 
                                    className={`text-xs px-2 py-0.5 rounded ${
                                      isStandard
                                        ? "bg-blue-100 text-blue-800 border border-blue-200" 
                                        : isUsedByTemplate
                                          ? "bg-green-100 text-green-800 border border-green-200"
                                          : formData.template_id
                                            ? "bg-gray-100 text-gray-600 border border-gray-200"
                                            : "bg-gray-100 text-gray-700 border border-gray-200"
                                    }`}
                                    title={
                                      isStandard 
                                        ? "Standard variable" 
                                        : isUsedByTemplate 
                                          ? "Used by template" 
                                          : formData.template_id 
                                            ? "Not used by template (this is okay)" 
                                            : "Available in file"
                                    }
                                  >
                                    {header}
                                    {formData.template_id && !isStandard && !isUsedByTemplate && (
                                      <span className="text-gray-500"> (unused)</span>
                                    )}
                                  </span>
                                );
                              })}
                            </div>
                            {nonStandardFileHeaders.length > 0 && formData.template_id && (
                              <p className="text-xs text-gray-600 mt-1">
                                Some headers aren't used by the current template.
                              </p>
                            )}
                          </div>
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

              {/* campaign summary */}
              <CampaignSummary
                formData={formData}
                types={types}
                selectedOption={selectedOption}
                contactFiles={contactFiles}
                getTemplateName={getTemplateName}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}