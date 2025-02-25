import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Campagne, CampagneType } from "@/types/types";
import { useToast } from "@/hooks/use-toast";
import { Template } from "@/types/templateType";
import { ChevronDown } from "lucide-react";
import CampaignContactAssignment from "../campaign_components/CampaignContactAssignment";
import contactService from "@/services/api/contactService";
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
    status: campagne?.status || "draft",
    scheduled_at: campagne?.scheduled_at || "", // Initialize with empty string
  });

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

  const [loading, setLoading] = useState(false);
  const [isGroupDropdownOpen, setIsGroupDropdownOpen] = useState(false);
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);

  const [selectedOption, setSelectedOption] = useState<
    "contact" | "group" | ""
  >("");

  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    // Client-side validation for scheduled_at
    if (formData.scheduled_at) {
      const scheduledDate = new Date(formData.scheduled_at);
      const now = new Date();

      if (scheduledDate <= now) {
        setError("Scheduled date must be in the future");
        setLoading(false);
        return;
      }
    }

    console.log("Submitting formData:", formData);

    try {
      await onSubmit(formData);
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden outline-none focus:outline-none bg-black bg-opacity-50"
      onClick={closeModal}
    >
      <div
        className="relative w-full max-w-lg mx-auto my-6 h-[calc(100vh-3rem)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex flex-col w-full bg-white border-0 rounded-lg shadow-lg outline-none focus:outline-none max-h-[90vh]">
          <div className="flex items-start justify-between p-5 border-b border-solid rounded-t border-blueGray-200">
            <h3 className="text-xl font-semibold">
              {campagne ? "Edit Campagne" : "Create Campagne"}{" "}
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="w-full p-2 border rounded-md"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                />
              </div>
              <div className="space-y-4" >
                <Label htmlFor="type">Type</Label>
                <div className="relative">
                  <div
                    className="flex items-center justify-between border rounded-md p-2 cursor-pointer"
                    onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
                  >
                    <span>
                      {types.find((t) => t.id === formData.type_id)?.name ||
                        "Select a type"}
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
                                type_id:
                                  formData.type_id === type.id
                                    ? undefined
                                    : type.id,
                              });
                              setIsTypeDropdownOpen(false);
                            }}
                          >
                            <input
                              type="checkbox"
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

              <div className="space-y-4" >
                <Label htmlFor="template">Template</Label>
                <div className="relative">
                  <div
                    className="flex items-center justify-between border rounded-md p-2 cursor-pointer"
                    onClick={() => setIsGroupDropdownOpen(!isGroupDropdownOpen)}
                  >
                    <span>
                      {templates.find((t) => t.id === formData.template_id)
                        ?.name || "Select a template"}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </div>

                  {isGroupDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg top-full">
                      <div className="p-2">
                        {/* Add Clear Selection option */}
                        <div
                          className="p-2 text-sm cursor-pointer text-red-600 hover:bg-gray-100"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              template_id: undefined,
                            });
                            setIsGroupDropdownOpen(false);
                          }}
                        >
                          Clear Selection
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
                                  // Toggle selection: unselect if clicking the same item
                                  template_id:
                                    formData.template_id === template.id
                                      ? undefined
                                      : template.id,
                                });
                                setIsGroupDropdownOpen(false);
                              }}
                            >
                              <input
                                type="checkbox"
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
              </div>

              <div className="space-y-4">
                <Label>Assignment Method</Label>
                <Select
                  onValueChange={(value) =>
                    setSelectedOption(value as "contact" | "group")
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionnez une méthode" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem
                      className=" hover:bg-blue-600 hover:text-white hover:cursor-pointer"
                      value="contact"
                    >
                      Affecter par Contact
                    </SelectItem>
                    <SelectItem
                      className=" hover:bg-blue-600 hover:text-white hover:cursor-pointer"
                      value="group"
                    >
                      Affecter par Groupe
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
              </div>

              <div>
                <div>
                  <Label htmlFor="scheduled_at">Schedule</Label>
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
                  />
                </div>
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
        </div>
      </div>
    </div>
  );
}
