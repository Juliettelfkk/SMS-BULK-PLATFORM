"use client";
import { columnsTemplate } from "@/components/Columns";
import DataTable from "@/components/DataTable";
import DeleteModal from "@/components/forms/DeleteModal";
import TableSearch from "@/components/TableSearch";
import TemplateForm from "@/components/template/TemplateForm";
import DropDownMenu from "@/components/ui/DropDownMenu";
import { toast, useToast } from "@/hooks/use-toast";
import { templateApi } from "@/services/api/template";
import type { Template } from "@/types/templateType";
import { cp } from "fs";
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

  const fetchTemplates = async () => {
    try {
      const data = await templateApi.getAll();
      setTemplates(data);
      console.log("Templates:", data);
    } catch (error: any) {
      toast({
        open: true,
        title: "Error",
        description: "Failed to fetch templates",
        variant: "destructive",
      });
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchTemplates();
  }, []);

  const openModal = useCallback(() => {
    setEditingTemplate(null);
    setError("");
    setSuccessMessage("");
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setError("");
    setSuccessMessage("");
  }, []);

  const handleEdit = useCallback((template: Template) => {
    setEditingTemplate(template);
    setIsOpen(true);
  }, []);

  const handleDelete = useCallback((templateId: number) => {
    setTemplateToDelete(templateId);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (templateToDelete !== null) {
      try {
        await templateApi.delete(templateToDelete);
        toast({
          open: true,
          description: "Template deleted successfully",
          className: "bg-green-600 text-white",
        });
        fetchTemplates();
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
      }
    }
  };

  const handleFormSubmit = async (templateData: Template) => {
    try {
      if (editingTemplate && editingTemplate.id) {
        await templateApi.update(editingTemplate.id, templateData);
        toast({
          open: true,
          className: "bg-green-600 text-white",
          description: "Template updated successfully",
        });
      } else {
        await templateApi.create(templateData);
        toast({
          open: true,
          className: "bg-green-600 text-white",
          description: "Template created successfully",
        });
      }

      setSuccessMessage("Template created successfully");
      closeModal();
      fetchTemplates(); 
    } catch (error: any) {
      const errorMessage = typeof error === 'string' 
      ? error 
      : error.message || "An unexpected error occurred";
      setError(error || "An unexpected error occurred");
      console.error("form sublimt error" , error);
    }
  };

  return (
    <div className="bg-white p-4 flex-1 rounded-md m-3 mt-0">
      {/* Top  */}
      <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
        {/* Title and Total Elements left side */}
        <div className="flex flex-col">
          <h1 className="hidden md:block text-lg font-semibold">Template</h1>
          <span className="hidden md:block text-default-400 text-small">
            Total records
          </span>
        </div>

        {/* right side top */}
        <div className="flex  justify-end align-bottom md:flex-row items-center  gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="w-full sm:w-80">
            <TableSearch
              placeholder="Search..."
              onSearch={(term: string) => console.log(term)}
            />
          </div>

          {/* Dropdown */}
          <div className="relative inline-block text-left">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <DropDownMenu />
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
          loading={loading}
          
          columns={columnsTemplate}
          data={templates}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onSearch={""}
        />
      </div>

      <div>
      

       {isOpen && (
          <TemplateForm
          template={editingTemplate  ?? undefined}
          successMessage={successMessage}
          error={error}
          closeModal={closeModal}
          onSubmit={handleFormSubmit}
          />
        )}

        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          description="Are you sure you want to delete this template?"
        />
      </div>
    </div>
  );
}
