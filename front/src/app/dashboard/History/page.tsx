"use client";
import { useCallback, useEffect, useState } from "react";
import DataTable from "@/components/DataTable";
import { getActivityLogs } from "@/services/api/activity-logs";
import { ActivityLog } from "@/types/activityLogs"; // Adjust based on your types
import { columnsHistory } from "@/components/Columns";
import { toast } from "@/hooks/use-toast";
import TableSearch from "@/components/TableSearch";
import Pagination from "@/components/Pagination";
import DeleteModal from "@/components/forms/DeleteModal";
import { useRouter } from "next/navigation";
import ExportButton from "@/components/ExportButton";
import Filtration, { FilterCondition } from "@/components/Filtration";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function History() {
  const router = useRouter();

  const [logs, setLogs] = useState<ActivityLog[]>([]); // State to store the logs
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [totalPages, setTotalPages] = useState(1); // Add state for total pages
  const [currentPage, setCurrentPage] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [filters, setFilters] = useState<FilterCondition[]>([]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Fetch logs on mount
  useEffect(() => {
    const fetchLogs = async () => {
      // setLoading(true);
      try {
        const response = await getActivityLogs(currentPage, searchTerm);
        const { data, pagination } = response;

        setLogs(data);
        setTotalPages(pagination.last_page);
        setTotalElements(pagination.total);
      } catch (error) {
        toast({
          open: true,
          title: "Error",
          description: "Failed to fetch activity logs",
          variant: "destructive",
        });
        console.error("Error fetching activity logs:", error);
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, [currentPage, searchTerm]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset current page when searching
  };

  const handleView = useCallback((log: ActivityLog) => {
    console.log("Viewing log:", log);
    router.push(`/dashboard/History/${log.id}`);
  }, []);

  const handleFilterChange = (newFilters: FilterCondition[]) => {
      setFilters(newFilters);
      setCurrentPage(1); // Reset to first page when filters change
    };

  // const handleDelete = useCallback((id: number) => {
  //   console.log("Deleting log with ID:", id);
  //   setLogDelete(id);
  //   setIsDeleteModalOpen(true);
  // }, []);

  // const confirmDelete = async () => {
  //   if (logDelete !== null) {
  //     try {
  //       await deleteActivityLog(logDelete);
  //       setTotalElements(totalElements - 1);
  //       toast({
  //         open: true,
  //         description: "Log deleted successfully",
  //         className: "bg-green-600 text-white",
  //       });

  //     } catch (error: any) {
  //       toast({
  //         open: true,
  //         title: "Error",
  //         description: error.message || "Failed to delete log",
  //         variant: "destructive",
  //       });
  //       console.log("Error deleting log:", error);
  //     } finally {
  //       setIsDeleteModalOpen(false);
  //       setLogDelete(null);
  //     }
  //   }
  // };

  return (
    <div className="">
    <Breadcrumb pageName="History" />
      <div className="bg-white rounded-xl border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
      <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
        <div className="flex flex-col">
          {/* Title and Total Elements */}
          <h1 className="hidden md:block text-lg font-semibold">Activity Logs</h1>
          <span className="hidden md:block text-default-400 text-small">
            Total {totalElements} records
          </span>
        </div>

        {/* Search Bar */}
        <div className="flex  justify-end align-bottom md:flex-row items-center  gap-4 w-full md:w-auto">
          <div className="w-full sm:w-80 ">
            <TableSearch
              placeholder="Search by Action or Entity..."
              onSearch={handleSearch}
            />
          </div>
          <div className="relative inline-block text-left">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <Filtration
                columns={columnsHistory}
                onFilterChange={handleFilterChange}
              />
            </div>
          </div>

          <div className="relative inline-block text-left">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <ExportButton value="activity-logs" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <DataTable
          columns={columnsHistory}
          data={logs}
          loading={loading}
          // onEdit={onEdit}
          // onDelete={handleDelete}
          handleView={handleView}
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

      {/* <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        description="Are you sure you want to delete this log?"
      /> */}
    </div>
        </div>


  );
}
