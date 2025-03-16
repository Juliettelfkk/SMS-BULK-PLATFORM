"use client";
import { useCallback, useEffect, useState } from "react";
import { Campagne } from "@/types/types";
import { useToast } from "@/hooks/use-toast";
import campagneService from "@/services/api/campagneService";
import DataTable from "@/components/DataTable";
import { columnsCampagne } from "@/components/Columns";
import TableSearch from "@/components/TableSearch";
import Pagination from "@/components/Pagination";
import CampagneForm from "@/components/forms/CampagneForm";
import DeleteModal from "@/components/forms/DeleteModal";
import { FilterCondition } from "@/components/Filtration";
import Filtration from "@/components/Filtration";
import ExportButton from "@/components/ExportButton";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { ListIcon, PlusIcon, TypeIcon } from "lucide-react";
import { useTemplates } from "@/hooks/useTemplates";
import { useRouter } from "next/navigation";
import { useTypes } from "@/hooks/useTypes";

export default function CampagnePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [campagnes, setCampagnes] = useState<Campagne[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCampagne, setEditingCampagne] = useState<Campagne | null>(null);
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [campagneToDelete, setCampagneToDelete] = useState<number | null>(null);
  const [filters, setFilters] = useState<FilterCondition[]>([]);
  const { templates, loading: templatesLoading } = useTemplates();
  const { types, loading: typesLoading } = useTypes();

  const router = useRouter();

  const goToTypePage = () => {
    router.push("/dashboard/campagne/Types");
  };

  const fetchCampagnes = async () => {
    setLoading(true);
    try {
      const response = await campagneService.getCampagnes(
        currentPage,
        searchTerm,
        filters
      );
      setCampagnes(response.data);
      setTotalPages(response.pagination.last_page);
      setTotalElements(response.pagination.total);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch campagnes",
        variant: "destructive",
        className: "bg-red-500 text-white",
      });
      setCampagnes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampagnes();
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
    setEditingCampagne(null);
    setError("");
    setSuccessMessage("");
    setIsOpen(true);
  }, []);

  const closeModal = () => {
    setIsOpen(false);
    setError("");
    setSuccessMessage("");
  };

  const handleEdit = useCallback((campagne: Campagne) => {
    setEditingCampagne(campagne);
    setIsOpen(true);
  }, []);

  const handleDelete = useCallback((id: number) => {
    setCampagneToDelete(id);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (campagneToDelete === null) return;

    try {
      await campagneService.deleteCampagne(campagneToDelete);
      toast({
        description: "Campagne deleted successfully",
        className: "bg-green-500 text-white",
        duration: 3000,
      });
      fetchCampagnes();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete campagne",
        variant: "destructive",
        className: "bg-red-500 text-white",
      });
    } finally {
      setIsDeleteModalOpen(false);
      setCampagneToDelete(null);
    }
  };

  const handleView = useCallback((campagne: Campagne) => {
    console.log("id" + campagne.id) ;
    router.push(`/dashboard/campagne/${campagne.id}`);
  }, []);

  const handleFormSubmit = async (campagneData: Campagne) => {
    try {
      if (editingCampagne) {
        await campagneService.updateCampagne(editingCampagne.id!, campagneData);
        toast({
          description: "Campagne updated successfully",
          className: "bg-green-500 text-white",
          duration: 3000,
        });
      } else {
        await campagneService.createCampagne(campagneData);
        toast({
          description: "Campagne created successfully",
          className: "bg-green-500 text-white",
        });
      }
      setSuccessMessage("Campagne created successfully");
      closeModal();
      fetchCampagnes();
    } catch (error: any) {
      setError(error.message || "Failed to save campagne");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="">
      <Breadcrumb pageName="Campagne" />

      <div className="bg-white rounded-xl border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
        <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
          <div className="flex flex-col">
            <h1 className="hidden md:block text-lg font-semibold">Campagnes</h1>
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
              <div
                className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
                title="Filter Campagnes"
              >
                <Filtration
                  columns={columnsCampagne}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>

            <div
              className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
              title="Export Campagnes"
            >
              <ExportButton value="campagnes" />
            </div>

            <button
              onClick={openModal}
              className=" w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
              title="Add a campagne"
            >
              <PlusIcon className="w-6 h-6 text-black" />
            </button>

            <button
              onClick={goToTypePage}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
              aria-label="Manage types"
              title="Type Management"
            >
              <ListIcon className="w-6 h-6 text-black" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <DataTable
            columns={columnsCampagne}
            data={campagnes}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            searchTerm={searchTerm}
            filters={filters}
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

        {isOpen && (
          <CampagneForm
            error={error}
            setError={setError}
            successMessage={successMessage}
            setSuccessMessage={setSuccessMessage}
            campagne={editingCampagne || undefined}
            closeModal={closeModal}
            onSubmit={handleFormSubmit}
            templates={templates}
            types={types}
          />
        )}

        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          description="Are you sure you want to delete this campagne?"
        />
      </div>
    </div>
  );
}
