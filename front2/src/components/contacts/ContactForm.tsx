import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Contact, ContactGroup } from "@/types/types";
import { contactGroupService } from "@/services/api/contactGroupService";
import { ChevronDown, Search } from "lucide-react";

interface ContactFormProps {
  contact?: Contact | null;
  isOpen: boolean;
  closeModal: () => void;
  onSubmit: (data: Partial<Contact>) => Promise<void>;
  error: string;
  successMessage: string;
  setError: (error: string) => void;
  setSuccessMessage: (message: string) => void;
}

export default function ContactForm({
  contact,
  isOpen,
  closeModal,
  onSubmit,
  error,
  successMessage,
  setError,
  setSuccessMessage,
}: ContactFormProps) {
  const [loading, setLoading] = useState(false);
  const [groups, setGroups] = useState<ContactGroup[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [isGroupDropdownOpen, setIsGroupDropdownOpen] = useState(false);
  const [groupSearchTerm, setGroupSearchTerm] = useState("");

  const [formData, setFormData] = useState<Partial<Contact>>({
    full_name: contact?.full_name || "",
    email: contact?.email || "",
    phone_number: contact?.phone_number || "",
    address: contact?.address || "",
    groups: contact?.groups || [],
  });

  useEffect(() => {
    // Reset form when modal opens/closes or contact changes
    setFormData({
      full_name: contact?.full_name || "",
      email: contact?.email || "",
      phone_number: contact?.phone_number || "",
      address: contact?.address || "",
      groups: contact?.groups || [],
    });

    // Clear previous error/success messages
    setError("");
    setSuccessMessage("");
  }, [isOpen, contact, setError, setSuccessMessage]);

  useEffect(() => {
    const fetchGroups = async () => {
      if (isOpen) {
        setLoadingGroups(true);
        try {
          const response = await contactGroupService.getGroups(1, "", []);
          setGroups(response.data);
        } catch (error) {
          console.error("Failed to fetch groups:", error);
        } finally {
          setLoadingGroups(false);
        }
      }
    };

    fetchGroups();
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    // Basic validation
    if (!formData.phone_number) {
      setError("Phone number is required");
      setLoading(false);
      return;
    }

    // Email validation if provided
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    // Extract group IDs
    const groupIds = formData.groups
      ? formData.groups.map((group) => group.id)
      : [];
    const formDataToSend = {
      ...formData,
      groups: groupIds,
    };

    console.log("Form Data Before Submit:", formDataToSend);

    try {
      await onSubmit(formDataToSend);
      // Reset form after successful submission
      setFormData({
        full_name: "",
        email: "",
        phone_number: "",
        address: "",
        groups: [],
      });

      console.log("data" + formData);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleGroupSelection = (group: ContactGroup) => {
    setFormData((prev) => {
      const currentGroups = prev.groups || [];
      const isSelected = currentGroups.some((g) => g.id === group.id);

      return {
        ...prev,
        groups: isSelected
          ? currentGroups.filter((g) => g.id !== group.id)
          : [...currentGroups, group],
      };
    });
  };

  // Don't render anything if not open
  if (!isOpen) return null;

  // Filter groups based on search term
  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(groupSearchTerm.toLowerCase())
  );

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
              {contact ? "Edit Contact" : "Create Contact"}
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
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="Enter email address"
                />
              </div>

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

              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="Enter address"
                />
              </div>

              <div>
                <Label>Groups</Label>
                <div className="relative">
                  <div
                    className="flex items-center justify-between border rounded-md p-2 cursor-pointer"
                    onClick={() => setIsGroupDropdownOpen(!isGroupDropdownOpen)}
                  >
                    <span>
                      {formData.groups?.length
                        ? groups
                            .filter((g) =>
                              formData.groups?.some(
                                (group) => group.id === g.id
                              )
                            )
                            .map((g) => g.name)
                            .join(", ")
                        : "Select groups"}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </div>

                  {isGroupDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white  border rounded-md shadow-lg top-full">
                      {" "}
                      <div className="p-2 border-b ">
                        <div className="p-2 border-b">
                          <Input
                            placeholder="Search..."
                            value={groupSearchTerm}
                            onChange={(e) => setGroupSearchTerm(e.target.value)}
                          />
                        </div>
                        <div className="max-h-[200px] overflow-y-auto scrollable-hidden">
                          {filteredGroups.map((group) => (
                            <div
                              key={group.id}
                              className={`p-2 cursor-pointer hover:bg-gray-100 flex items-center ${
                                formData.groups?.some((g) => g.id === group.id)
                                  ? "bg-blue-50"
                                  : ""
                              }`}
                              onClick={() => toggleGroupSelection(group)}
                            >
                              <input
                                type="checkbox"
                                checked={formData.groups?.some(
                                  (g) => g.id === group.id
                                )}
                                readOnly
                                className="mr-2"
                              />
                              {group.name}
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-end p-2 border-t">
                          <Button
                            type="button"
                            className="mr-2 text-white"
                            size="sm"
                            onClick={() => setIsGroupDropdownOpen(false)}
                          >
                            Done
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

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
                  disabled={loading || !formData.phone_number}
                  className={`${
                    !formData.phone_number
                      ? "opacity-50 cursor-not-allowed"
                      : "text-white"
                  }`}
                >
                  {loading ? "Saving..." : contact ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
