"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown, X, Loader2 } from "lucide-react";
import { Blacklist } from "@/types/types";
import campagneService from "@/services/api/campagneService";
import { blacklistService } from "@/services/api/blacklistService";

interface BlacklistFormProps {
  isOpen: boolean;
  closeModal: () => void;
  onSubmit: (blacklistData: any, isEditing: boolean) => Promise<void>;
  error: string;
  successMessage: string;
  setError: (error: string) => void;
  setSuccessMessage: (message: string) => void;
  editingBlacklist?: Blacklist | null;
  phoneNumber?: string;
}

export default function BlacklistForm({
  isOpen,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
  editingBlacklist = null,
  phoneNumber = "",
}: BlacklistFormProps) {
  const [loading, setLoading] = useState(false);
  const [loadingItem, setLoadingItem] = useState(false);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [isCampaignDropdownOpen, setIsCampaignDropdownOpen] = useState(false);
  const [campaignSearchTerm, setCampaignSearchTerm] = useState("");
  
  const [formData, setFormData] = useState({
    phone_number: phoneNumber || "",
    reason: "",
    block_all_campaigns: true,
    selected_campaigns: [] as any[],
  });

  const isEditing = !!editingBlacklist;
  const formTitle = isEditing ? "Edit Blacklist Entry" : "Add to Blacklist";
  const submitButtonText = isEditing ? "Update Blacklist" : "Add to Blacklist";

  // Fetch campaigns when component mounts
  useEffect(() => {
    const fetchCampaigns = async () => {
      if (isOpen) {
        setLoadingCampaigns(true);
        try {
          const response = await campagneService.getCampagnes(1, "", []);
          setCampaigns(response.data);
        } catch (error: any) {
          console.error("Failed to fetch campaigns:", error);
        } finally {
          setLoadingCampaigns(false);
        }
      }
    };

    fetchCampaigns();
  }, [isOpen]);

  // Load blacklist item when editing
  useEffect(() => {
    const fetchBlacklistItem = async () => {
      if (isEditing && editingBlacklist) {
        setLoadingItem(true);
        
        try {
          // If we need to fetch additional details (no all_campaigns data available)
          if (!editingBlacklist.all_campaigns && !editingBlacklist.block_all_campaigns) {
            console.log("Fetching complete blacklist details");
            const fullItem = await blacklistService.getBlacklistItem(editingBlacklist.id);
            console.log("Full item:", fullItem);
            populateFormData(fullItem);
          } else {
            console.log("Using existing blacklist data");
            populateFormData(editingBlacklist);
          }
        } catch (error: any) {
          setError("Failed to load blacklist details");
          console.error(error);
        } finally {
          setLoadingItem(false);
        }
      } else {
        // Reset form for new blacklist entry
        setFormData({
          phone_number: phoneNumber || "",
          reason: "",
          block_all_campaigns: true,
          selected_campaigns: [],
        });
      }
      
      // Clear messages
      setError("");
      setSuccessMessage("");
    };

    fetchBlacklistItem();
  }, [isOpen, editingBlacklist, isEditing, phoneNumber, setError, setSuccessMessage]);

  // Populate form with existing data
  const populateFormData = (item: Blacklist) => {
    // Early exit if item is not valid
    if (!item) {
      console.error("Invalid blacklist item:", item);
      setError("Invalid blacklist data received");
      return;
    }
    
    console.log("Populating form with:", item);
    
    if (item.block_all_campaigns) {
      // If blocking all campaigns, no specific campaigns to select
      setFormData({
        phone_number: item.phone_number,
        reason: item.reason,
        block_all_campaigns: true,
        selected_campaigns: [],
      });
      return;
    }
    
    // For campaign-specific blacklisting
    const selectedCampaigns: any[] = [];
    
    // First, add the current campaign if it exists
    if (item.campaign) {
      selectedCampaigns.push(item.campaign);
    }
    
    // If we have all_campaigns from the API, use those (they contain full campaign details)
    if (item.all_campaigns && Array.isArray(item.all_campaigns) && item.all_campaigns.length > 0) {
      // Clear the array and use the complete list from all_campaigns
      selectedCampaigns.length = 0;
      
      // Add each campaign object, making sure to avoid duplicates
      const addedIds = new Set<number>();
      
      item.all_campaigns.forEach(campaign => {
        if (!addedIds.has(campaign.id)) {
          selectedCampaigns.push(campaign);
          addedIds.add(campaign.id);
        }
      });
      
      console.log("Selected campaigns from all_campaigns:", selectedCampaigns);
    }
    // Fallback to campaign IDs if all_campaigns is not available
    else if (item.all_campaign_ids && Array.isArray(item.all_campaign_ids)) {
      // Find corresponding campaign objects for each ID
      const addedIds = new Set<number>();
      
      // Add the primary campaign first if it exists
      if (item.campaign) {
        selectedCampaigns.push(item.campaign);
        addedIds.add(item.campaign.id);
      }
      
      // Then add the rest of the campaigns
      item.all_campaign_ids.forEach(id => {
        // Skip if this campaign is already in our list
        if (addedIds.has(id)) return;
        
        const campaign = campaigns.find(c => c.id === id);
        if (campaign) {
          selectedCampaigns.push(campaign);
          addedIds.add(id);
        }
      });
      
      console.log("Selected campaigns from all_campaign_ids:", selectedCampaigns);
    }
    
    setFormData({
      phone_number: item.phone_number,
      reason: item.reason,
      block_all_campaigns: item.block_all_campaigns,
      selected_campaigns: selectedCampaigns,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    // Validation
    if (!formData.phone_number) {
      setError("Phone number is required");
      setLoading(false);
      return;
    }

    if (!formData.reason) {
      setError("Reason for blacklisting is required");
      setLoading(false);
      return;
    }

    if (!formData.block_all_campaigns && formData.selected_campaigns.length === 0) {
      setError("Please select at least one campaign or enable 'Block all campaigns'");
      setLoading(false);
      return;
    }

    // Prepare data for submission
    const blacklistData = {
      phone_number: formData.phone_number,
      reason: formData.reason,
      block_all_campaigns: formData.block_all_campaigns,
      campaign_ids: !formData.block_all_campaigns 
        ? formData.selected_campaigns.map(c => c.id) 
        : undefined,
    };

    console.log("Submitting data:", blacklistData);

    try {
      await onSubmit(blacklistData, isEditing);
      // Don't reset the form since we'll be closing it
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleCampaignSelection = (campaign: any) => {
    setFormData(prev => {
      const isSelected = prev.selected_campaigns.some(c => c.id === campaign.id);
      
      return {
        ...prev,
        selected_campaigns: isSelected
          ? prev.selected_campaigns.filter(c => c.id !== campaign.id)
          : [...prev.selected_campaigns, campaign],
      };
    });
  };

  // Filter campaigns based on search term
  const filteredCampaigns = campaigns.filter(campaign => 
    campaign.name.toLowerCase().includes(campaignSearchTerm.toLowerCase())
  );

  // Don't render if modal is not open
  if (!isOpen) return null;

  // Show loading state while fetching item details
  if (loadingItem) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden outline-none focus:outline-none bg-black bg-opacity-50"
      >
        <div className="relative w-full max-w-lg mx-auto my-6 bg-white rounded-lg p-6 flex flex-col items-center">
          <Loader2 className="h-8 w-8 text-red-500 animate-spin mb-4" />
          <p>Loading blacklist details...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden outline-none focus:outline-none bg-black bg-opacity-50"
      onClick={closeModal}
    >
      <div
        className="relative w-full max-w-lg mx-auto my-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex flex-col w-full bg-white border-0 rounded-lg shadow-lg outline-none focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between p-5 border-b border-solid rounded-t">
            <h3 className="text-xl font-semibold">
              {formTitle}
            </h3>
            <button
              className="p-1 ml-auto bg-transparent border-0 text-black float-right text-2xl leading-none font-semibold outline-none focus:outline-none"
              onClick={closeModal}
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="relative p-6 flex-auto max-h-[70vh] overflow-y-auto">
            {/* Error message */}
            {error && (
              <div className="bg-red-100 text-red-800 p-3 rounded-md mb-4">
                {error}
              </div>
            )}

            {/* Success message */}
            {successMessage && (
              <div className="bg-green-100 text-green-800 p-3 rounded-md mb-4">
                {successMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Phone Number Input */}
              <div>
                <Label htmlFor="phone_number">Phone Number *</Label>
                <Input
                  id="phone_number"
                  value={formData.phone_number}
                  onChange={(e) =>
                    setFormData({ ...formData, phone_number: e.target.value })
                  }
                  placeholder="Enter phone number"
                  required
                />
              </div>

              {/* Blacklist Reason */}
              <div>
                <Label htmlFor="reason">Reason for Blacklisting *</Label>
                <Textarea
                  id="reason"
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({ ...formData, reason: e.target.value })
                  }
                  placeholder="Why is this number blacklisted?"
                  rows={3}
                  required
                />
              </div>

              {/* Blocking Options */}
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="block-all-campaigns"
                  checked={formData.block_all_campaigns}
                  onCheckedChange={(checked) => {
                    setFormData({
                      ...formData,
                      block_all_campaigns: checked as boolean
                    });
                  }}
                />
                <Label 
                  htmlFor="block-all-campaigns" 
                  className="cursor-pointer"
                >
                  Block from all campaigns
                </Label>
              </div>

              {/* Campaign Selection - only show if not blocking all */}
              {!formData.block_all_campaigns && (
                <div>
                  <Label>Select Campaigns</Label>
                  <div className="relative">
                    <div
                      className="flex items-center justify-between border rounded-md p-2 cursor-pointer"
                      onClick={() => setIsCampaignDropdownOpen(!isCampaignDropdownOpen)}
                    >
                      <span className="truncate">
                        {formData.selected_campaigns.length > 0
                          ? `${formData.selected_campaigns.length} campaign(s) selected`
                          : "Select campaigns"}
                      </span>
                      <ChevronDown className="w-4 h-4 flex-shrink-0" />
                    </div>

                    {isCampaignDropdownOpen && (
                      <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-[300px] overflow-hidden">
                        <div className="p-2 border-b">
                          <Input
                            placeholder="Search campaigns..."
                            value={campaignSearchTerm}
                            onChange={(e) => setCampaignSearchTerm(e.target.value)}
                          />
                        </div>
                        
                        {/* Selected campaigns */}
                        {formData.selected_campaigns.length > 0 && (
                          <div className="p-2 border-b flex flex-wrap gap-1">
                            {formData.selected_campaigns.map(campaign => (
                              <div 
                                key={`selected-${campaign.id}`}
                                className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full flex items-center"
                              >
                                <span className="mr-1">{campaign.name}</span>
                                <X 
                                  size={14} 
                                  className="cursor-pointer"
                                  onClick={() => toggleCampaignSelection(campaign)}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                        
                        <div className="max-h-[200px] overflow-y-auto">
                          {loadingCampaigns ? (
                            <div className="p-4 text-center text-gray-500">Loading campaigns...</div>
                          ) : filteredCampaigns.length > 0 ? (
                            filteredCampaigns.map((campaign) => (
                              <div
                                key={campaign.id}
                                className={`p-2 cursor-pointer hover:bg-gray-100 flex items-center ${
                                  formData.selected_campaigns.some((c) => c.id === campaign.id)
                                    ? "bg-blue-50"
                                    : ""
                                }`}
                                onClick={() => toggleCampaignSelection(campaign)}
                              >
                                <input
                                  type="checkbox"
                                  checked={formData.selected_campaigns.some(
                                    (c) => c.id === campaign.id
                                  )}
                                  readOnly
                                  className="mr-2"
                                />
                                {campaign.name}
                              </div>
                            ))
                          ) : (
                            <div className="p-4 text-center text-gray-500">No campaigns found</div>
                          )}
                        </div>

                        <div className="flex justify-end p-2 border-t">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setIsCampaignDropdownOpen(false)}
                          >
                            Done
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Form Actions */}
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModal}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    submitButtonText
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}