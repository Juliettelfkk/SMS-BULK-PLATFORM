"use client";
import { columnsTemplate, columnsUser } from "@/components/Columns";
import DataTable from "@/components/DataTable";
import ExportButton from "@/components/ExportButton";
import Filtration, { FilterCondition } from "@/components/Filtration";
import DeleteModal from "@/components/forms/DeleteModal";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import TemplateForm from "@/components/template/TemplateForm";
import Breadcrumb from "@/components/ui/Breadcrumb";
import DropDownMenu from "@/components/ui/DropDownMenu";
import { useToast } from "@/hooks/use-toast";
import { templateApi } from "@/services/api/template";
import type { Template } from "@/types/templateType";
import { set } from "date-fns";
import { PlusIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export default function Template() {
  const [isOpen, setIsOpen] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<number | null>(null);
    const [filters, setFilters] = useState<FilterCondition[]>([]);


  const handleFilterChange = (newFilters: FilterCondition[]) => {
    console.log('Applying filters:', newFilters);
    setFilters(newFilters);
    // Optionally reset to first page when filters change
    setCurrentPage(1);
  };


  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const fetchTemplates =  async () => {
    setLoading(true);
      try {
      const response = await templateApi.getAll({ currentPage, searchTerm  , filters });
      setTemplates(response.data);
      setTotalPages(response.pagination.last_page);
      setTotalElements(response.pagination.total);
    } catch (error: any) {
      toast({
        open: true,
        title: "Error",
        description: error.message || "Failed to fetch templates",
        variant: "destructive",
      });
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  } 

  useEffect(() => {
    fetchTemplates();
  }, [currentPage, searchTerm , filters]);

  const openModal = useCallback(() => {
    setEditingTemplate(null);
    setError("");
    setSuccessMessage("");
    setIsOpen(true);
  }, []);

  const closeModal = () => {
    setIsOpen(false);
    setError("");
    setSuccessMessage("");
  };
   
  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleEdit = useCallback((template: Template) => {
    setEditingTemplate(template);
    setIsOpen(true);
  }, []);

  const handleDelete = useCallback((templateId: number) => {
    setTemplateToDelete(templateId);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDelete = async () => {
    if(!templateToDelete) return;

      try {
        await templateApi.delete(templateToDelete);

        toast({
          open: true,
          description: "Template deleted successfully",
          className: "bg-green-500 text-white",
        });
        await fetchTemplates();

      } catch (error: any) {
        toast({
          open: true,
          title: "Error",
          description: error.message || "Failed to delete template",
          variant: "destructive",
        });
      } finally {
        setIsDeleteModalOpen(false);
        setTemplateToDelete(null);
      };
  
    };



  const handleFormSubmit = async (templateData: Template) => {
    try {
      if (editingTemplate) {
        await templateApi.update(editingTemplate.id!, templateData);
        toast({
          open: true,
          description: "Template updated successfully",
          className: "bg-green-500 text-white",
        });
        
      } else {
        await templateApi.create(templateData);
        toast({
          open: true,
          description: "Template created successfully",
          className: "bg-green-500 text-white",
        });
      }
      setSuccessMessage("Template created successfully");
      closeModal();
      fetchTemplates();
      // setIsOpen(false);
      // setEditingTemplate(null);
    } catch (error: any) {
      console.log("Error in page:", error);
      setError(error || "Failed to save template");
    }
  };

  return (
    <div className="">
      <Breadcrumb pageName="Templates" />
        <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
      {/* Top  */}
      <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
        {/* Title and Total Elements left side */}
        <div className="flex flex-col">
          <span className="hidden md:block text-default-400 text-small">
            Total records : {totalElements}
          </span>
        </div>

        {/* right side top */}
        <div className="flex  justify-end align-bottom md:flex-row items-center  gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="w-full sm:w-80">
            <TableSearch
              placeholder="Search..."
              onSearch={handleSearch}
            />
          </div>

          <div className="relative inline-block text-left">
            <div
              className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
            >
              <Filtration
                columns={columnsTemplate}
                onFilterChange={handleFilterChange}
              />
            </div>
          </div>

          <div className="relative inline-block text-left">
            <div
              className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
            >
              <ExportButton
                value='templates'
              />
            </div>
          </div>

          <button
            onClick={openModal}
            className=" w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
          >
            <PlusIcon className="w-6 h-6 text-black-600" />
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <DataTable
          columns={columnsTemplate}
          data={templates}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchTerm={searchTerm}
        />
      </div>

      {/* Pagination */}
        <div className="mt-4 flex justify-center">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                setLoading={setLoading}
              />
            </div>

      <div>
        {isOpen && (
          <TemplateForm
          setError={setError}
          setSuccessMessage={setSuccessMessage}
            template={editingTemplate ?? undefined}
            successMessage={successMessage}
            error={error}
            closeModal={closeModal}
            onSubmit={handleFormSubmit}
          />
        )}

{isDeleteModalOpen && (
        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Template"
          description="Are you sure you want to delete this template?"
        />
      )}
      </div>
    </div>
      
    </div>
  
  );
}