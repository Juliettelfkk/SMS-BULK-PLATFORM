"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Contact, ContactGroup } from "@/types/types";
import { useToast } from "@/hooks/use-toast";
import DataTable from "@/components/DataTable";
import { columnsFiles } from "@/components/Columns";
import TableSearch from "@/components/TableSearch";
import Pagination from "@/components/Pagination";
import ContactForm from "@/components/contacts/ContactForm";
import ContactGroupForm from "@/components/contacts/ContactGroupForm";
import BlacklistForm from "@/components/contacts/BlacklistForm";
import DeleteModal from "@/components/forms/DeleteModal";
import { FilterCondition } from "@/components/Filtration";
import Filtration from "@/components/Filtration";
import ExportButton from "@/components/ExportButton";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { PlusIcon, UsersIcon, ShieldAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { contactGroupService } from "@/services/api/contactGroupService";
import { blacklistService } from "@/services/api/blacklistService";
import contactService from "@/services/api/contactService";
import FileUploadHandler from "@/components/template/FileUploadHandler";

export default function ContactPage() {
    // State for contacts
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [files, setFiles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [filters, setFilters] = useState<FilterCondition[]>([]);
    const [filesCurrentPage, setFilesCurrentPage] = useState(1);

    // Modal management
    const [activeModal, setActiveModal] = useState<
        "contact" | "group" | "blacklist" | "delete" | null
    >(null);

    // Editing states
    const [editingContact, setEditingContact] = useState<Contact | null>(null);
    const [editingGroup, setEditingGroup] = useState<ContactGroup | null>(null);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(
        null
    );
    const [deletingContactId, setDeletingContactId] = useState<number | null>(
        null
    );

    // Form states
    const [error, setError] = useState<string>("");
    const [successMessage, setSuccessMessage] = useState<string>("");

    const { toast } = useToast();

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

    const fetchFiles = useCallback(async () => {
        setLoading(true);
        try {
            const response = await contactService.getContactFiles(
                filesCurrentPage,
                searchTerm,
                filters
            );
            setFiles(response.data);
            // Add pagination for files
            setTotalPages(response.pagination.last_page);
            setTotalElements(response.pagination.total);
        } catch (error: any) {
            toast({
                open: true,
                title: "Error",
                description: error.message || "Failed to fetch files",
                className: "bg-red-500 text-white",
            });
            setFiles([]);
        } finally {
            setLoading(false);
        }
    }, [filesCurrentPage, searchTerm, filters, toast]);
    

    useEffect(() => {
        fetchContacts();
    }, [fetchContacts]);


    // Then update your useEffect to fetch files when dependencies change
    useEffect(() => {
        fetchFiles();
    }, [fetchFiles]);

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

    // Contact Handlers
    const handleCreateContact = async (contactData: Partial<Contact>) => {
        try {
            await contactService.createContact(contactData as Contact);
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
            setError(error.message || "Failed to save contact");
        }
    };

    const handleUpdateContact = async (contactData: Partial<Contact>) => {
        if (!editingContact?.id) return;

        try {
            await contactService.updateContact(editingContact.id, contactData as Contact);
            toast({
                open: true,
                description: "Contact updated successfully",
                className: "bg-green-500 text-white",
            });
            closeModal();
            fetchContacts();
        } catch (error: any) {
             // Check if error is a string or an ApiError object
  const errorMessage = typeof error === 'string' 
  ? error 
  : (error.message || "An unexpected error occurred");

// Now display errorMessage which is guaranteed to be a string
setError(errorMessage);
        }
    };

    // Group Handlers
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
            setError(error.message || "Failed to save group");
        }
    };

    // Blacklist Handlers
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
            setError(error.message || "Failed to add contact to blacklist");
        }
    };

    // Delete Handler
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
                description: error.message || "Failed to delete contact",
                variant: "destructive",
            });
        }
    };

    // File Upload Handler
    const handleUploadSuccess = () => {
        fetchContacts();
        fetchFiles();
        toast({
            description: "Contacts imported successfully",
            className: "bg-green-500 text-white",
        });
    };

    // File Download Handler
    const handleDownloadFile = async (fileId: number) => {
        try {
            await contactService.downloadContactFile(fileId);
            toast({
                description: "File downloaded successfully",
                className: "bg-green-500 text-white",
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message || "Failed to download file",
                variant: "destructive",
            });
        }
    };

    return (
        <div className="space-y-6">
            <Breadcrumb pageName="Contact Management" />

            <div className="bg-white rounded-xl border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
                {/* Header with actions */}
                <div className="flex flex-col md:flex-row items-center justify-between pb-4 gap-4">
                    <div className="flex flex-col">
                        <h1 className="text-lg font-semibold">Contacts</h1>
                        <span className="text-sm text-gray-500">
                            Total {totalElements} records
                        </span>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="w-full md:w-80">
                            <TableSearch
                                placeholder="Search contacts..."
                                onSearch={setSearchTerm}
                            />
                        </div>

                        <Filtration
                            columns={columnsFiles}
                            onFilterChange={setFilters}
                        />

                        <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
                            <ExportButton value="contacts" />
                        </div>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
                                    <PlusIcon className="w-6 h-6 text-black" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-48 bg-white"
                            >
                                <DropdownMenuItem
                                    onClick={() => openContactModal()}
                                    className="cursor-pointer hover:bg-secondary transition-colors"
                                >
                                    <UsersIcon className="w-4 h-4 mr-2" />
                                    Add Contact
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => openGroupModal()}
                                    className="cursor-pointer hover:bg-secondary transition-colors"
                                >
                                    <UsersIcon className="w-4 h-4 mr-2" />
                                    Create Group
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Import section */}
                <div className="mb-6">
                    <FileUploadHandler onUploadSuccess={handleUploadSuccess} />
                </div>

                {/* Files table */}
                <div className="overflow-x-auto">
                <DataTable
                    columns={columnsFiles}
                    data={files}
                    loading={loading}
                    onEdit={(file) => handleDownloadFile(file.id)}
                    onDelete={(id) => openDeleteModal(id)}
                    searchTerm={searchTerm}
                    filters={filters}
                    />
                </div>

                {/* Pagination */}
                <div className="mt-4 flex justify-center">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        setLoading={setLoading}
                    />
                </div>

                {/* Modals */}
                {activeModal === "contact" && (
                    <ContactForm
                        key={`contact-modal-${editingContact?.id || "new"}`}
                        contact={editingContact}
                        isOpen={true}
                        closeModal={closeModal}
                        onSubmit={
                            editingContact
                                ? handleUpdateContact
                                : handleCreateContact
                        }
                        error={error}
                        successMessage={successMessage}
                        setError={setError}
                        setSuccessMessage={setSuccessMessage}
                    />
                )}

                {activeModal === "group" && (
                    <ContactGroupForm
                        key={`group-modal-${editingGroup?.id || "new"}`}
                        group={editingGroup}
                        isOpen={true}
                        closeModal={closeModal}
                        onSubmit={handleCreateGroup}
                        error={error}
                        successMessage={successMessage}
                        setError={setError}
                        setSuccessMessage={setSuccessMessage}
                    />
                )}

                {activeModal === "blacklist" && selectedContact && (
                    <BlacklistForm
                        key={`blacklist-modal-${selectedContact.id}`}
                        contact={selectedContact}
                        closeModal={closeModal}
                        onSubmit={handleBlacklist}
                        error={error}
                        successMessage={successMessage}
                        setError={setError}
                        setSuccessMessage={setSuccessMessage}
                    />
                )}

                {activeModal === "delete" && (
                    <DeleteModal
                        key={`delete-modal-${deletingContactId}`}
                        isOpen={true}
                        onClose={closeModal}
                        onConfirm={handleDelete}
                        description="Are you sure you want to delete this contact? This action cannot be undone."
                    />
                )}
            </div>
        </div>
    );
}