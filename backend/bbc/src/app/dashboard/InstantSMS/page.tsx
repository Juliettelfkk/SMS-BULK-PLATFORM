"use client";
import { ColumnsInstantSMS } from "@/components/Columns";
import DataTable from "@/components/DataTable";
import ExportButton from "@/components/ExportButton";
import Filtration, { FilterCondition } from "@/components/Filtration";
import DeleteModal from "@/components/forms/DeleteModal";
import InstantSMSForm from "@/components/instantSMS/InstantSMSForm";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { useToast } from "@/hooks/use-toast";
import { useFetchContactsAndGroups } from "@/hooks/useFetchContactsAndGroups";
import { contactGroupService } from "@/services/api/contactGroupService";
import contactService from "@/services/api/contactService";

import {
  InstantSMS,
  InstantSMSFormData,
  InstantSmsService,
} from "@/services/api/instantSmsService";
import { Contact, ContactGroup } from "@/types/types";
import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

export default function InstantSMSPage() {
  const [sms, setSms] = useState<InstantSMS[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<FilterCondition[]>([]);
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [isOpen, setIsOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingSms, setEditingSms] = useState<InstantSMSFormData | null>(null);
  const [deletingSmsId, setDeletingSmsId] = useState<number | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  
  // Fetch contacts and groups only once on component mount
  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       setLoading(true);
  //       const contactsResponse = await contactService.getContacts(1, "", []);
  //       const groupsResponse = await contactGroupService.getGroups(1, "", []);
        
  //       setContacts(contactsResponse.data || []);
  //       setGroups(groupsResponse.data || []);
  //     } catch (error) {
  //       console.error("Error fetching data:", error);
  //       toast({
  //         title: "Error", 
  //         description: "Failed to load contacts and groups", 
  //         className: "bg-red-500 text-white"
  //       });
      
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchData();
  // }, []);

  const { contacts, groups, contactsLoading } = useFetchContactsAndGroups();

  const fetchSMS = useCallback(async () => {
    setLoading(true);
    try {
      const response = await InstantSmsService.getAll(
        currentPage,
        searchTerm,
        filters
      );
      setSms(response.data);
      setTotalPages(response.pagination.last_page);
      setTotalElements(response.pagination.total);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch SMS",
        className: "bg-red-500 text-white",
      });
      setSms([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, filters, searchTerm, toast]);
  
  useEffect(() => {
    fetchSMS();
  }, [fetchSMS]);

  const handleSubmit = async (formData: InstantSMSFormData) => {
    try {
      await InstantSmsService.create(formData);
      closeModal();
      
      toast({
        description: "SMS created successfully",
        className: "bg-green-500 text-white",
      });
      
      fetchSMS();
    } catch (error: any) {
      setError(error.message || "Failed to create SMS");
    }
  };
  
  const handleEdit = useCallback((sms: InstantSMSFormData) => {
    setEditingSms(sms);
    setIsOpen(true);
  }, []);

  const handleupdateSms = async (sms: InstantSMSFormData) => {
    if (!editingSms?.id) return;
    try {
      await InstantSmsService.update(editingSms.id, sms);
      closeModal();
      
      toast({
        description: "SMS updated successfully",
        className: "bg-green-500 text-white",
      });
      setSuccessMessage("SMS updated successfully");
      
      // Fetch SMS data after update succeeds
      fetchSMS();
    } catch (error: any) {
      setError(error.message || "Failed to update SMS");
    }
  };
  
  const handleDelete = async (smsId: number) => {
    setDeletingSmsId(smsId);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingSmsId) return;
    try {
      await InstantSmsService.delete(deletingSmsId);
      
      toast({
        description: "SMS deleted successfully",
        className: "bg-green-500 text-white",
      });
      
      await fetchSMS();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete SMS",
        className: "bg-red-500 text-white",
      });
    } finally {
      setIsDeleteModalOpen(false);
      setDeletingSmsId(null);
    }
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };
  
  const handleFilterChange = (newFilters: FilterCondition[]) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const openSmsModal = useCallback(() => {
    setEditingSms(null); 
    setError("");
    setSuccessMessage("");
    setIsOpen(true);
  }, []);

  const closeModal = () => {
    setIsOpen(false);
    setEditingSms(null);
    setError("");
    setSuccessMessage("");
  };
    const handleView = useCallback((smsId: InstantSMS) => {
      console.log("id" + smsId); ;
      router.push(`/dashboard/InstantSMS/${smsId.id}`);
    }, []);
  
  return (
    <div>
      <Breadcrumb pageName="Instant SMS" />
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
        {/* header */}
        <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
          {/* Title and Total Elements left side */}
          <div className="flex flex-col">
            <span className="hidden md:block text-default-400 text-small">
              Total records : {totalElements}
            </span>
          </div>

          {/* right side top */}
          <div className="flex justify-end align-bottom md:flex-row items-center gap-4 w-full md:w-auto">
            <div className="w-full sm:w-80">
              <TableSearch placeholder="Search... " onSearch={handleSearch} />
            </div>
            <div className="relative inline-block text-left">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
                <Filtration
                  columns={ColumnsInstantSMS}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>

            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <ExportButton value="instant-sms" />
            </div>

            <button
              onClick={openSmsModal}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
            >
              <PlusIcon className="w-6 h-6 text-black-600" />
            </button>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <DataTable
            columns={ColumnsInstantSMS}
            data={sms}
            loading={loading}
            onDelete={handleDelete}
            searchTerm={searchTerm}
            handleView={handleView}
          />
        </div>
        <div className="mt-4 flex justify-center">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            setLoading={setLoading}
          />
        </div>
      </div>
      {isOpen && (
        <InstantSMSForm
          // key={`sms-modal-${editingSms?.id || "new"}`}
          error={error}
          setError={setError}
          successMessage={successMessage}
          setSuccessMessage={setSuccessMessage}
          sms={editingSms}
          isOpen={isOpen}
          closeModal={closeModal}
          onSubmit={editingSms ? handleupdateSms : handleSubmit}
          contacts={contacts}     
          groups={groups}    
        />
      )}
      {isDeleteModalOpen && (
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete SMS"
          description="Are you sure you want to delete this SMS?"
        />
      )}
    </div>
  );
}