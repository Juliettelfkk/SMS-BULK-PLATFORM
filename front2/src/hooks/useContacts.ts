import { useState, useCallback, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

import { Contact, ContactGroup } from "@/types/types";
import { FilterCondition } from "@/components/Filtration";
import contactService from "@/services/api/contactService";
import { contactGroupService } from "@/services/api/contactGroupService";
import { blacklistService } from "@/services/api/blacklistService";

export const useContacts = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filters, setFilters] = useState<FilterCondition[]>([]);
  const { toast } = useToast();
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [activeModal, setActiveModal] = useState<
    "contact" | "group" | "blacklist" | "delete" | null
  >(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [editingGroup, setEditingGroup] = useState<ContactGroup | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [deletingContactId, setDeletingContactId] = useState<number | null>(
    null
  );

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await contactService.getContacts(
        currentPage,
        searchTerm,
        filters
      );
      setContacts(response.data);
      setTotalPages(response.pagination.last_page);
      setTotalElements(response.pagination.total);
    } catch (error: any) {
      toast({
        open: true,
        title: "Error",
        description: error.message || "Failed to fetch contacts",
        className: "bg-red-500 text-white",
      });
      setContacts([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, filters, toast]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);
  // Modal Open Functions
  const openContactModal = (contact?: Contact | null) => {
    setActiveModal("contact");
    setEditingContact(contact || null);
    // Reset any previous errors
    setError("");
    setSuccessMessage("");
  };

  const openGroupModal = (group?: ContactGroup | null) => {
    setActiveModal("group");
    setEditingGroup(group || null);
    // Reset any previous errors
    setError("");
    setSuccessMessage("");
  };

  const openBlacklistModal = (contact: Contact) => {
    setActiveModal("blacklist");
    setSelectedContact(contact);
    // Reset any previous errors
    setError("");
    setSuccessMessage("");
  };

  // Delete Modal
  const openDeleteModal = (contactId: number) => {
    setActiveModal("delete");
    setDeletingContactId(contactId);
  };

  // Close Modal Function
  const closeModal = () => {
    // Reset all modal-related states
    setActiveModal(null);
    setEditingContact(null);
    setEditingGroup(null);
    setSelectedContact(null);
    setDeletingContactId(null);

    // Clear any lingering messages
    setError("");
    setSuccessMessage("");
  };

  const handleCreateContact = async (contactData: Partial<Contact>) => {
    try {
      await contactService.createContact(contactData);
      toast({
        open: true,
        description: "Contact created successfully",
        className: "bg-green-500 text-white",
      });
      setSuccessMessage("Contact created successfully");
      closeModal();
      fetchContacts();
    } catch (error: any) {
      console.log("Error in page:", error);

      setError(error || "Failed to save contact");
    }
  };

  const handleUpdateContact = async (contactData: Partial<Contact>) => {
    if (!editingContact?.id) return;

    try {
      await contactService.updateContact(editingContact.id, contactData);
      toast({
        open: true,
        description: "Contact updated successfully",
        className: "bg-green-500 text-white",
      });
      closeModal();
      fetchContacts();
    } catch (error: any) {
      setError(error || "Failed to update contact");
    }
  };
  const handleCreateGroup = async (groupData: Partial<ContactGroup>) => {
    try {
      await contactGroupService.createGroup(groupData);
      toast({
        description: "Group created successfully",
        className: "bg-green-500 text-white",
      });
      closeModal();
      fetchContacts();
    } catch (error: any) {
      setError(error || "Failed to save group");
    }
  };
  const handleBlacklist = async (blacklistData: any) => {
    try {
      await blacklistService.addToBlacklist(blacklistData);
      toast({
        description: "Contact added to blacklist successfully",
        className: "bg-green-500 text-white",
      });
      closeModal();
      fetchContacts();
    } catch (error: any) {
      setError(error || "Failed to add contact to blacklist");
    }
  };

  const handleDelete = async () => {
    if (!deletingContactId) return;

    try {
      await contactService.deleteContact(deletingContactId);
      toast({
        description: "Contact deleted successfully",
        className: "bg-green-500 text-white",
      });
      closeModal();
      fetchContacts();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error || "Failed to delete contact",
        variant: "destructive",
      });
    }
  };

  // File Upload Handler
  const handleUploadSuccess = () => {
    fetchContacts();
    toast({
      description: "Contacts imported successfully",
      className: "bg-green-500 text-white",
    });
  };

  return {
    contacts,
    loading,
    currentPage,
    totalPages,
    totalElements,
    searchTerm,
    filters,
    error,
    successMessage,
    activeModal,
    editingContact,
    editingGroup,
    selectedContact,
    deletingContactId,
    handleCreateContact,
    handleUpdateContact,
    handleCreateGroup,
    handleBlacklist,
    handleDelete,
    handleUploadSuccess,
    closeModal,
    openContactModal,
    openGroupModal,
    openBlacklistModal,
    openDeleteModal,
  };
};
