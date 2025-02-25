"use client";
import { ColumnsType } from "@/components/Columns";
import DataTable from "@/components/DataTable";
import DeleteConfirmationModal from "@/components/DeleteConfirmationModal";
import ExportButton from "@/components/ExportButton";
import Filtration, { FilterCondition } from "@/components/Filtration";
import DeleteModal from "@/components/forms/DeleteModal";
import { TypeFormModal } from "@/components/forms/TypeFormModal";
import Pagination from "@/components/Pagination";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { SearchInput } from "@/components/ui/SearchInput";
import { useToast } from "@/hooks/use-toast";
import { TypeApi } from "@/services/api/CampagneType";
import { CampagneType } from "@/types/types";
import { PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";

export default function Types() {
  const [types, setTypes] = useState<CampagneType[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filters, setFilters] = useState<FilterCondition[]>([]);
  const [loading, setLoading] = useState(false);

  // Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<CampagneType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});

  // Delete confirmation state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [typeToDelete, setTypeToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters: FilterCondition[]) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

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

  const handleDeleteClick = (id: number) => {
    // Find the type by id to get its name for the confirmation modal
    const typeToBeDeleted = types.find((type) => type.id === id);
    if (typeToBeDeleted) {
      setTypeToDelete(id);
      setDeleteModalOpen(true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (typeToDelete === null) return;

    setIsDeleting(true);
    try {
      await TypeApi.delete(typeToDelete);
      toast({
        open: true,
        description: "Type deleted successfully",
        className: "bg-green-500 text-white",
      });
      setDeleteModalOpen(false);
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
      setIsDeleting(false);
      setTypeToDelete(null);
    }
  };

  const handleSubmit = async (values: CampagneType) => {
    setIsSubmitting(true);
    setFormErrors({});

    try {
      if (selectedType && selectedType.id !== undefined) {
        await TypeApi.update(selectedType.id, values);
        toast({
          open: true,
          title: "Success",
          description: "Type updated successfully",
          className: "bg-green-500 text-white",
        });
      } else {
        const response = await TypeApi.create(values);
        toast({
          open: true,
          title: "Success",
          description: response.message || "Type created successfully!",
          className: "bg-green-500 text-white",
        });
      }
      setIsModalOpen(false);
      fetchTypes();
    } catch (error: any) {
      // Handle validation errors
      if (error.response?.data?.errors) {
        setFormErrors(error.response.data.errors);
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
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get type name for the delete confirmation
  const getTypeNameById = (id: number | null): string => {
    if (id === null) return "this type";
    const type = types.find((t) => t.id === id);
    return type?.name || "this type";
  };
  const handleEditClick = (item: CampagneType) => {
    console.log("Edit clicked for item:", item);
    setSelectedType(item);
    setIsModalOpen(true); // Make sure the modal opens explicitly
  };

  return (
    <div className="">
      <Breadcrumb pageName="Types" />
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
        <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
          {/* left side */}
          <div className="flex flex-col">
            <span className="hidden md:block text-default-400 text-small">
              Total records: {totalElements}
            </span>
          </div>
          {/* right side */}

          <div className="flex justify-end align-bottom md:flex-row items-center gap-4 w-full md:w-auto">
            <SearchInput
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Search types..."
            />
            <div className="relative inline-block text-left">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
                <Filtration
                  columns={ColumnsType}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>

            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <ExportButton value="types" />
            </div>

            <button
              className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
              onClick={() => {
                setSelectedType(null);
                setFormErrors({});
                setIsModalOpen(true);
              }}
              aria-label="Add new type"
            >
              <PlusIcon className="w-6 h-6 text-black-600" />
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <DataTable
            columns={ColumnsType}
            data={types}
            searchTerm={searchTerm}
            onDelete={handleDeleteClick}
            onEdit={handleEditClick}
            loading={loading}
          />
        </div>

        <div className="mt-4 flex justify-center">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            setLoading={setLoading}
          />
        </div>

        {/* Type Form Modal */}
        <TypeFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          initialValues={selectedType}
          isSubmitting={isSubmitting}
          errors={formErrors}
        />

        {/* Delete Confirmation Modal */}
        {/* <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={handleDeleteConfirm}
          itemName={getTypeNameById(typeToDelete)}
          isDeleting={isDeleting}
        /> */}

        <DeleteModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={handleDeleteConfirm}
          description={`Are you sure you want to delete ${getTypeNameById(
            typeToDelete
          )}?`}
        />
      </div>
    </div>
  );
}
