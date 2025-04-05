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
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [groups, setGroups] = useState<ContactGroup[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingSms, setEditingSms] = useState<InstantSMSFormData | null>(null);
  const [deletingSmsId, setDeletingSmsId] = useState<number | null>(null);
  const { toast } = useToast();
  const router = useRouter();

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
  }, [currentPage, filters, searchTerm]);
  useEffect(() => {
    fetchSMS();
  }, [fetchSMS]);

  const handleSubmit = async (formData: InstantSMSFormData) => {
    try {
      await InstantSmsService.create(formData);
      fetchSMS();
      closeModal();

      toast({
        description: "SMS created successfully",
        className: "bg-green-500 text-white",
      });
      // Handle success
    } catch (error) {
      // Handle error

      setError("Failed to create SMS");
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
      fetchSMS();
      closeModal();

      toast({
        open: true,
        description: "SMS updated successfully",
        className: "bg-green-500 text-white",
      });
      setSuccessMessage("SMS updated successfully");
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
      await fetchSMS();
      toast({
        description: "SMS deleted successfully",
        className: "bg-green-500 text-white",
      });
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
    console.log("Applying filters:", newFilters);
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const openSmsModal = useCallback(() => {
    setError("");
    setSuccessMessage("");
    setIsOpen(true);
  }, []);

  const closeModal = () => {
    setIsOpen(false);
    setError("");
    setSuccessMessage("");
  };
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
          <div className="flex  justify-end align-bottom md:flex-row items-center  gap-4 w-full md:w-auto">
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
              <ExportButton value="" />
            </div>

            <button
              onClick={openSmsModal}
              className=" w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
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
            onEdit={handleEdit}
            onDelete={handleDelete}
            searchTerm={searchTerm}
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
          key={`sms-modal-${editingSms?.id || "new"}`}
          sms={editingSms}
          isOpen={isOpen}
          setError={setError}
          closeModal={closeModal}
          onSubmit={editingSms ? handleupdateSms : handleSubmit}
          successMessage={successMessage}
          setSuccessMessage={setSuccessMessage}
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
