"use client";
import { useEffect, useState } from "react";
import DataTable from "@/components/DataTable";
import { getActivityLogs } from "@/services/api/activity-logs";
import { ActivityLog } from "@/types/activityLogs"; // Adjust based on your types
import { columnsHistory } from "@/components/Columns";
import { toast } from "@/hooks/use-toast";
import TableSearch from "@/components/TableSearch";
import Pagination from "@/components/Pagination";

export default function History() {
  // States for data, loading, and other logic
  const [logs, setLogs] = useState<ActivityLog[]>([]); // State to store the logs
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [totalPages, setTotalPages] = useState(1); // Add state for total pages
  const [currentPage, setCurrentPage] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Fetch logs on mount
  useEffect(() => {
    const fetchLogs = async () => {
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

  // Handlers for editing and deleting logs (optional)
  // const onEdit = (id: number) => {
  //   console.log("Editing log with ID:", id);

  // };
  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset current page when searching
  };

  const onDelete = (id: number) => {
    console.log("Deleting log with ID:", id);
    setLogs((prevData) => prevData.filter((log) => log.id !== id));
  };

  return (
    <div className="bg-white p-4 flex-1 rounded-md m-3 mt-0">
      <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="w-full sm:w-80">
            <TableSearch
              placeholder="Search by Action or entity"
              onSearch={handleSearch}
            />
          </div>
        </div>
        <div className="flex ">
          {/* Title and Total Elements */}
          <h1 className="hidden md:block text-lg font-semibold">History</h1>
        </div>
      </div>
      <span className="hidden md:block text-default-400 text-small">
        Total {totalElements} records
      </span>
      <div className="mt-4 overflow-x-auto">
        <DataTable
          columns={columnsHistory}
          data={logs}
          loading={loading}
          // onEdit={onEdit}
          onDelete={onDelete}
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


  );
}
