"use client";

import { useCallback, useEffect, useState } from "react";
import { Blacklist } from "@/types/types";
import { useToast } from "@/hooks/use-toast";
import DataTable from "@/components/DataTable";
import TableSearch from "@/components/TableSearch";
import Pagination from "@/components/Pagination";
import DeleteModal from "@/components/forms/DeleteModal";
import { FilterCondition } from "@/components/Filtration";
import Filtration from "@/components/Filtration";
import ExportButton from "@/components/ExportButton";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { ShieldXIcon, AlertTriangleIcon, PlusIcon, Pencil, Trash2 } from "lucide-react";
import { blacklistService } from "@/services/api/blacklistService";
import BlacklistForm from "@/components/contacts/BlacklistForm";

// Updated columns definition to show all campaigns
const columnsBlacklist = [
  {
    header: "Phone Number",
    accessorKey: "phone_number",
    cell: ({ row }) => (
      <div className="font-medium">{row.original.phone_number || "—"}</div>
    ),
  },
  {
    header: "Reason",
    accessorKey: "reason",
  },
  {
    header: "Block Level",
    accessorKey: "block_all_campaigns",
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        {row.original.block_all_campaigns ? (
          <div className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
            All Campaigns
          </div>
        ) : (
          <div className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
            Specific Campaigns
          </div>
        )}
      </div>
    ),
  },
  {
    header: "Campaigns",
    accessorKey: "campaign.name",
    cell: ({ row }) => {
      // For "block all campaigns" entries, show "All Campaigns"
      if (row.original.block_all_campaigns) {
        return <div>All Campaigns</div>;
      }
      
      // If we have all_campaigns data, show all campaign names
      if (row.original.all_campaigns && Array.isArray(row.original.all_campaigns) && row.original.all_campaigns.length > 0) {
        return (
          <div className="flex flex-wrap gap-1">
            {row.original.all_campaigns.map((campaign) => (
              <span 
                key={campaign.id} 
                className="px-2 py-0.5 bg-blue-50 border border-blue-100 rounded-md text-xs"
              >
                {campaign.name}
              </span>
            ))}
          </div>
        );
      }
      
      // If we only have campaign IDs but no campaign details
      if (row.original.all_campaign_ids && 
          Array.isArray(row.original.all_campaign_ids) && 
          row.original.all_campaign_ids.length > 0) {
        return (
          <div>
            {row.original.all_campaign_ids.length} campaign(s)
            {row.original.campaign?.name && ` including ${row.original.campaign.name}`}
          </div>
        );
      }
      
      // Fallback to single campaign or placeholder
      const campaignName = row.original.campaign?.name || "—";
      return <div>{campaignName}</div>;
    },
  },
  {
    header: "Date Added",
    accessorKey: "created_at",
    cell: ({ row }) => (
      <div>
        {new Date(row.original.created_at).toLocaleDateString()}
      </div>
    ),
  },
  {
    header: "Actions",
    accessorKey: "actions",
    sortable: false
  }
];

export default function BlacklistPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [blacklistItems, setBlacklistItems] = useState<Blacklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const [filters, setFilters] = useState<FilterCondition[]>([]);
  const [phoneToBlacklist, setPhoneToBlacklist] = useState<string>("");
  const [editingBlacklist, setEditingBlacklist] = useState<Blacklist | null>(null);

  const { toast } = useToast();

  const fetchBlacklist = useCallback(async () => {
    setLoading(true);
    try {
      const response = await blacklistService.getBlacklist(
        currentPage,
        searchTerm,
        filters
      );
      
      // Log the response data to verify all_campaigns is present
      console.log("Blacklist data:", response.data);
      
      setBlacklistItems(response.data);
      setTotalPages(response.pagination.last_page);
      setTotalElements(response.pagination.total);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch blacklist",
        variant: "destructive",
      });
      setBlacklistItems([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, filters, toast]);

  useEffect(() => {
    fetchBlacklist();
  }, [fetchBlacklist]);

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

  const openCreateModal = useCallback((phoneNumber?: string) => {
    setEditingBlacklist(null);
    setPhoneToBlacklist(phoneNumber || "");
    setError("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }, []);

  const openEditModal = useCallback((blacklist: Blacklist) => {
    setEditingBlacklist(blacklist);
    setPhoneToBlacklist("");
    setError("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }, []);

  const closeModal = () => {
    setIsFormOpen(false);
    setError("");
    setSuccessMessage("");
    setEditingBlacklist(null);
  };

  const handleEdit = useCallback((blacklist: Blacklist) => {
    // For campaign-specific blacklists, fetch full details before editing
    if (!blacklist.block_all_campaigns) {
      // If we don't have all_campaigns data yet, fetch the detailed blacklist
      if (!blacklist.all_campaigns || blacklist.all_campaigns.length === 0) {
        blacklistService.getBlacklistItem(blacklist.id)
          .then(fullBlacklist => {
            setEditingBlacklist(fullBlacklist);
            setIsFormOpen(true);
          })
          .catch(error => {
            toast({
              title: "Error",
              description: "Failed to load blacklist details",
              variant: "destructive",
            });
          });
        return;
      }
    }
    
    // If we already have complete data or it's a block-all entry
    openEditModal(blacklist);
  }, [openEditModal, toast]);

  const handleDelete = useCallback((id: number) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (itemToDelete === null) return;

    try {
      await blacklistService.removeFromBlacklist(itemToDelete);
      toast({
        description: "Phone number removed from blacklist successfully",
        className: "bg-green-500 text-white",
      });
      fetchBlacklist();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to remove from blacklist",
        variant: "destructive",
      });
    } finally {
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const handleFormSubmit = async (blacklistData: any, isEditing: boolean) => {
    try {
      if (isEditing && editingBlacklist) {
        await blacklistService.updateBlacklist(editingBlacklist.id, blacklistData);
        toast({
          description: "Blacklist entry updated successfully",
          className: "bg-green-500 text-white",
        });
      } else {
        await blacklistService.addToBlacklist(blacklistData);
        toast({
          description: "Phone number added to blacklist successfully",
          className: "bg-green-500 text-white",
        });
      }
      
      setSuccessMessage(isEditing 
        ? "Blacklist entry updated successfully" 
        : "Phone number added to blacklist successfully"
      );
      closeModal();
      fetchBlacklist();
    } catch (error: any) {
      setError(error.message || "Failed to process blacklist operation");
    }
  };

  if (loading && blacklistItems.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="">
      <Breadcrumb pageName="Blacklist" />

      <div className="bg-white rounded-xl border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
        <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
          <div className="flex flex-col">
            <h1 className="hidden md:block text-lg font-semibold">Blacklist Management</h1>
            <span className="hidden md:block text-default-400 text-small">
              Total {totalElements} records
            </span>
          </div>
          
          <div className="flex justify-end align-bottom md:flex-row items-center gap-4 w-full md:w-auto">
            <div className="w-full sm:w-80">
              <TableSearch
                placeholder="Search by phone number or reason..."
                onSearch={handleSearch}
              />
            </div>

            <div className="relative inline-block text-left">
              <div
                className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
                title="Filter Blacklist"
              >
                <Filtration
                  columns={columnsBlacklist}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>

            <div
              className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
              title="Export Blacklist"
            >
              <ExportButton value="blacklists" />
            </div>

            <button
              onClick={() => openCreateModal()}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
              title="Add to blacklist"
            >
              <PlusIcon className="w-6 h-6 text-black" />
            </button>
          </div>
        </div>

        {/* Info banner */}
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangleIcon className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-medium text-amber-800">About the Blacklist</h3>
            <p className="text-sm text-amber-700 mt-1">
              Phone numbers on this list will not receive messages. Numbers can be blacklisted for specific 
              campaigns or all campaigns. Remove numbers from this list to allow messaging again.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <DataTable
            columns={columnsBlacklist}
            data={blacklistItems}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            searchTerm={searchTerm}
            filters={filters}
            actionColumnTitle="Actions"
            deleteTooltip="Remove from blacklist"
            hideEditButton={false}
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

        {isFormOpen && (
          <BlacklistForm
            phoneNumber={phoneToBlacklist}
            isOpen={isFormOpen}
            closeModal={closeModal}
            onSubmit={handleFormSubmit}
            error={error}
            successMessage={successMessage}
            setError={setError}
            setSuccessMessage={setSuccessMessage}
            editingBlacklist={editingBlacklist}
          />
        )}

        <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Remove from Blacklist"
          description="Are you sure you want to remove this phone number from the blacklist? This will allow sending messages to this number again."
          confirmText="Remove from Blacklist"
          confirmButtonClass="bg-green-600 hover:bg-green-700"
        />
      </div>
    </div>
  );
}