import {
  InstantSMSFormData,
  InstantSmsService,
} from "@/services/api/instantSmsService";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Textarea } from "../ui/textarea";
import { Contact, ContactGroup } from "@/types/types";
import { contactGroupService } from "@/services/api/contactGroupService";
import contactService from "@/services/api/contactService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { AlertCircle, Badge, Loader, Check } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface SmsFormProps {
  sms: InstantSMSFormData | null;
  isOpen: boolean;
  closeModal: () => void;
  onSubmit: (smsData: InstantSMSFormData) => Promise<void>; 
  successMessage: string;
  setError: (error: string) => void;
  setSuccessMessage: (message: string) => void;
  onSubmitSuccess?: (response: any) => void; // Added missing prop type
}

export default function InstantSMSForm({
  sms,
  isOpen,
  closeModal,
  onSubmit,
  successMessage,
  setError,
  setSuccessMessage,
  onSubmitSuccess,
}: SmsFormProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [groups, setGroups] = useState<ContactGroup[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [recipientMethod, setRecipientMethod] = useState<
    "groups" | "contacts" | "manual"
  >("groups");

  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<number[]>([]);

  const [formData, setFormData] = useState<InstantSMSFormData>({
    message: "",
    contact_ids: [],
    group_ids: [],
    contact_data: {
      phone_number: "",
      full_name: "",
      email: "",
      address: "",
    },
  });

  // Fetch contacts and groups
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const contactsResponse = await contactService.getContacts(1, "", []);
        const groupsResponse = await contactGroupService.getGroups(1, "", []);

        setContacts(contactsResponse.data || []);
        setGroups(groupsResponse.data || []);
      } catch (error: any) {
        const errorMessage =
          error.message || "Failed to load contacts and groups";
        setLocalError(errorMessage);
        setError(errorMessage);
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [setError]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContactDataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      contact_data: {
        ...prev.contact_data!,
        [name]: value,
      },
    }));
  };

  const toggleGroup = (groupId: number) => {
    setSelectedGroups((prev) => {
      if (prev.includes(groupId)) {
        return prev.filter((id) => id !== groupId);
      } else {
        return [...prev, groupId];
      }
    });
  };

  const toggleContact = (contactId: number) => {
    setSelectedContacts((prev) => {
      if (prev.includes(contactId)) {
        return prev.filter((id) => id !== contactId);
      } else {
        return [...prev, contactId];
      }
    });
  };

useEffect(() => {
  if (recipientMethod === "groups") {
    setFormData((prev) => ({
      ...prev,
      group_ids: selectedGroups,
      contact_ids: [],
    }));
  } else if (recipientMethod === "contacts") {
    setFormData((prev) => ({
      ...prev,
      contact_ids: selectedContacts,
      group_ids: [],
    }));
  } else {
    setFormData((prev) => ({
      ...prev,
      contact_ids: [],
      group_ids: [],
    }));
  }
}, [recipientMethod, selectedGroups, selectedContacts]);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    setLoading(true);
    setLocalError(null);
    setError(""); // Clear any previous errors

    // Validate form based on recipient method
    if (recipientMethod === "groups" && selectedGroups.length === 0) {
      throw new Error("Please select at least one contact group");
    } else if (
      recipientMethod === "contacts" &&
      selectedContacts.length === 0
    ) {
      throw new Error("Please select at least one contact");
    } else if (
      recipientMethod === "manual" &&
      !formData.contact_data?.phone_number
    ) {
      throw new Error(
        "Phone number is required when entering contact manually"
      );
    }

    // Prepare data for submission
    let dataToSubmit: InstantSMSFormData = {
      message: formData.message || "",
    };

    if (recipientMethod === "groups") {
      dataToSubmit.group_ids = selectedGroups;
    } else if (recipientMethod === "contacts") {
      dataToSubmit.contact_ids = selectedContacts;
    } else {
      dataToSubmit.contact_data = formData.contact_data;
    }

    console.log("Data to submit:", dataToSubmit);

    // First try using the provided onSubmit function
    if (onSubmit) {
      await onSubmit(dataToSubmit);
    } else {
      // Fallback to direct service call
      const response = await InstantSmsService.create(dataToSubmit);
      setSuccess(true);
      setSuccessMessage("SMS has been sent successfully!");

      if (onSubmitSuccess) {
        onSubmitSuccess(response);
      }
    }
  } catch (error: any) {
    const errorMessage = error.message || "Failed to send SMS";
    setLocalError(errorMessage);
    
  } finally {
    setLoading(false);
  }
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
              {sms ? "Edit SMS" : "Create SMS"}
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
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Enter your SMS message here..."
                  required
                  className="h-32"
                />
                <div className="text-xs text-gray-500 flex justify-end">
                  {formData.message.length} / 160 characters
                </div>
              </div>

              {/* Recipients Selection */}
              <div className="space-y-4">
                <Label>Select Recipients</Label>
                <Tabs
                  defaultValue="groups"
                  onValueChange={(value) => setRecipientMethod(value as any)}
                  value={recipientMethod}
                >
                  <TabsList className="grid grid-cols-3 mb-4">
                    <TabsTrigger value="groups">Contact Groups</TabsTrigger>
                    <TabsTrigger value="contacts">
                      Individual Contacts
                    </TabsTrigger>
                    <TabsTrigger value="manual">Enter Manually</TabsTrigger>
                  </TabsList>

                  {/* Groups Tab */}
                  <TabsContent value="groups" className="space-y-4">
                    {loading ? (
                      <div className="flex justify-center p-4">
                        <Loader className="animate-spin" />
                      </div>
                    ) : groups.length === 0 ? (
                      <div className="text-center p-4 text-gray-500">
                        No contact groups available
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {groups.map((group) => (
                          <div
                            key={group.id}
                            className={`p-3 border rounded-md cursor-pointer ${
                              selectedGroups.includes(group.id)
                                ? "border-blue-500 bg-blue-50"
                                : "border-gray-200"
                            }`}
                            onClick={() => toggleGroup(group.id)}
                          >
                            <div className="flex items-center justify-between">
                              <span>{group.name}</span>
                              <Checkbox
                                checked={selectedGroups.includes(group.id)}
                                onCheckedChange={() => toggleGroup(group.id)}
                                id={`group-${group.id}`}
                              />
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {group.contacts_count || 0} contacts
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedGroups.length > 0 && (
                      <div className="mt-4">
                        <Label>Selected Groups:</Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {selectedGroups.map((groupId) => {
                            const group = groups.find((g) => g.id === groupId);
                            return (
                              <div
                                key={groupId}
                                className="inline-flex items-center bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-sm"
                              >
                                {group?.name || `Group ${groupId}`}
                                <button
                                  type="button"
                                  className="ml-1 text-blue-500 hover:text-blue-700"
                                  onClick={() => toggleGroup(groupId)}
                                >
                                  &times;
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  {/* Contacts Tab */}
                  <TabsContent value="contacts" className="space-y-4">
                    {loading ? (
                      <div className="flex justify-center p-4">
                        <Loader className="animate-spin" />
                      </div>
                    ) : contacts.length === 0 ? (
                      <div className="text-center p-4 text-gray-500">
                        No contacts available
                      </div>
                    ) : (
                      <div className="max-h-60 overflow-y-auto border rounded-md">
                        {contacts.map((contact) => (
                          <div
                            key={contact.id}
                            className={`p-3 border-b cursor-pointer ${
                              selectedContacts.includes(contact.id ?? -1) // Use a fallback value like -1 to handle undefined
                                ? "bg-blue-50"
                                : "hover:bg-gray-50"
                            }`}
                            onClick={() => toggleContact(contact.id ?? -1)} // Ensure that the ID is a number
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">
                                  {contact.full_name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {contact.phone_number}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedContacts.length > 0 && (
                      <div className="mt-4">
                        <Label>
                          Selected Contacts: {selectedContacts.length}
                        </Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {selectedContacts.slice(0, 5).map((contactId) => {
                            const contact = contacts.find(
                              (c) => c.id === contactId
                            );
                            return (
                              <div
                                key={contactId}
                                className="inline-flex items-center bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-sm"
                              >
                                {contact?.full_name ||
                                  contact?.phone_number ||
                                  `Contact ${contactId}`}
                                <button
                                  type="button"
                                  className="ml-1 text-blue-500 hover:text-blue-700"
                                  onClick={() => toggleContact(contactId)}
                                >
                                  &times;
                                </button>
                              </div>
                            );
                          })}
                          {selectedContacts.length > 5 && (
                            <div className="inline-flex items-center bg-gray-100 text-gray-700 px-2 py-1 rounded-md text-sm">
                              +{selectedContacts.length - 5} more
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  {/* Manual Entry Tab */}
                  <TabsContent value="manual" className="space-y-4">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="phone_number">Phone Number*</Label>
                        <Input
                          id="phone_number"
                          name="phone_number"
                          value={formData.contact_data?.phone_number || ""}
                          onChange={handleContactDataChange}
                          placeholder="+1234567890"
                          required={recipientMethod === "manual"}
                        />
                      </div>

                      <div>
                        <Label htmlFor="full_name">Full Name</Label>
                        <Input
                          id="full_name"
                          name="full_name"
                          value={formData.contact_data?.full_name || ""}
                          onChange={handleContactDataChange}
                          placeholder="John Doe"
                        />
                      </div>

                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.contact_data?.email || ""}
                          onChange={handleContactDataChange}
                          placeholder="john@example.com"
                        />
                      </div>

                      <div>
                        <Label htmlFor="address">Address</Label>
                        <Input
                          id="address"
                          name="address"
                          value={formData.contact_data?.address || ""}
                          onChange={handleContactDataChange}
                          placeholder="123 Main St, City"
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>

              {/* Local Error Message
              {setError() && (
                <div className="bg-red-50 text-red-600 p-3 rounded-md flex items-center gap-2">
                  <AlertCircle size={16} />
                  <span>{setLocalError}</span>
                  </div>
              )} */}

              {/* Success Message */}
              {success && (
                <div className="bg-green-50 text-green-600 p-3 rounded-md flex items-center gap-2">
                  <Check size={16} />
                  <span>SMS has been sent successfully!</span>
                </div>
              )}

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
                  className="bg-blue-600 hover:bg-blue-700 text-white transition-colors duration-200"
                >
                  {loading ? "Sending..." : sms ? "Update" : "Send SMS"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
