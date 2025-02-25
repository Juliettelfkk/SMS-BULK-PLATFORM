"use client";
import { CampagneType } from "@/types/types";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import DataTable from "@/components/DataTable";
import Filtration, { FilterCondition } from "@/components/Filtration";
import { TypeApi } from "@/services/api/CampagneType";
import { set } from "date-fns";
import Breadcrumb from "@/components/ui/Breadcrumb";
import TableSearch from "@/components/TableSearch";
import { ColumnsType } from "@/components/Columns";
import ExportButton from "@/components/ExportButton";
import { PlusIcon } from "lucide-react";
import Pagination from "@/components/Pagination";
import TypeFormModal from "@/components/forms/TypeFormModal";
import DeleteModal from "@/components/forms/DeleteModal";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import ArrowLeftIcon from "@heroicons/react/24/outline/ArrowLeftIcon";

export default function Types() {
  const [isOpen, setIsOpen] = useState(false);
  const [types, setTypes] = useState<CampagneType[]>([]);
  const [editType, setEditType] = useState<CampagneType | null>(null);
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [typeToDelete, setTypeToDelete] = useState<number | null>(null);
  const [filters, setFilters] = useState<FilterCondition[]>([]);
  const router = useRouter();

  const fetchTypes = async () => {
    setLoading(true);
    try {
      const response = await TypeApi.getTypes(currentPage, searchTerm, filters);
      setTypes(response.data);
      setTotalPages(response.meta.last_page);
      setTotalElements(response.meta.total);
    } catch (error: any) {
      toast({
        open: true,
        title: "Error",
        description:
          error.response?.data?.message ||
          error.message ||
          "Failed to fetch types",
        className: "bg-red-500 text-white",
        variant: "destructive",
      });
      setTypes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTypes();
  }, [currentPage, searchTerm, filters]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters: FilterCondition[]) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const openModal = useCallback(() => {
    setEditType(null);
    setError("");
    setSuccessMessage("");
    setIsOpen(true);
  }, []);

  const closeModal = () => {
    setIsOpen(false);
    setError("");
    setSuccessMessage("");
  };

  const handleEdit = useCallback((type: CampagneType) => {
    setEditType(type);
    setIsOpen(true);
  }, []);

  const handleDelete = useCallback((id: number) => {
    setTypeToDelete(id);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (typeToDelete === null) return;

    try {
      await TypeApi.delete(typeToDelete);
      toast({
        open: true,
        description: "Type deleted successfully",
        className: "bg-green-500 text-white",
      });
      fetchTypes();
    } catch (error: any) {
      toast({
        open: true,
        title: "Error",
        description:
          error.response?.data?.message ||
          error.message ||
          "Failed to delete type",
        className: "bg-red-500 text-white",
        variant: "destructive",
      });
    } finally {
      setIsDeleteModalOpen(false);
      setTypeToDelete(null);
    }
  };

  const handleFormSubmit = async (typeData: CampagneType) => { 
    try {
      if (editType) {
        await TypeApi.update(editType.id!, typeData);
        toast({
          open: true,
          title: "Success",
          description: "Type updated successfully",
          className: "bg-green-500 text-white",
        });
      } else {
        const response = await TypeApi.create(typeData);
        toast({
          open: true,
          title: "Success",
          description: response.message || "Type created successfully!",
          className: "bg-green-500 text-white",
        });
      }
      setSuccessMessage("Type created successfully");
      closeModal();
      fetchTypes();
    } catch (error: any) {
      console.log("Error: ", error.response?.data?.message);
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const errorMessages = Object.values(errors).flat().join(", ");
        
        setError(errorMessages); // Display errors in form
        
        throw error;
      } else {
        toast({
          open: true,
          title: "Error",
          description: 
            error.response?.data?.message || 
            error.message || 
            "Failed to save type",
          className: "bg-red-500 text-white",
          variant: "destructive",
        });
        throw error;
      }
    }
  };

  const getTypeNameById = (id: number | null): string => {
    if (id === null) return "this type";
    const type = types.find((t) => t.id === id);
    return type?.name || "this type";
  };

  return (
    <div className="">
     

     <Button
        variant="ghost"
        onClick={() => router.back()}
        className="text-blue-500 font-bold hover:text-blue-700 flex items-center"
      >
        <ArrowLeftIcon className="w-5 h-5 mr-2" />
        Back to Campagne
      </Button>


       
      <div className="bg-white rounded-xl border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
        <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
          <div className="flex flex-col">
            <h1 className="hidden md:block text-lg font-semibold">Types</h1>
            <span className="hidden md:block text-default-400 text-small">
              Total {totalElements} records
            </span>
          </div>

          <div className="flex justify-end align-bottom md:flex-row items-center gap-4 w-full md:w-auto">
            <div className="w-full sm:w-80">
              <TableSearch
                placeholder="Search by name or description..."
                onSearch={handleSearch}
              />
            </div>

            <div className="relative inline-block text-left">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
                <Filtration
                  columns={ColumnsType}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>

            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <ExportButton value="Types" />
            </div>
            <button
              onClick={openModal}
              className=" w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
            >
              <PlusIcon className="w-6 h-6 text-black" />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <DataTable
            columns={ColumnsType}
            data={types}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            searchTerm={searchTerm}
            filters={filters}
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
        {isOpen && (
          <TypeFormModal
            error={error}
            setError={setError}
            successMessage={successMessage}
            setSuccessMessage={setSuccessMessage}
            closeModal={closeModal}
            onSubmit={handleFormSubmit}
            type={editType || undefined}
          />
        )}

        <DeleteModal
        isOpen = {isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        description={`Are you sure you want to delete ${getTypeNameById(
          typeToDelete
        )}?`}
        />

      </div>
    </div>
  );
}
