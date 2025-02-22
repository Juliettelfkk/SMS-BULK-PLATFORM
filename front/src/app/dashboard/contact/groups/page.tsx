"use client";
import { columnsGroup, columnsTemplate } from "@/components/Columns";
import ContactGroupForm from "@/components/contacts/ContactGroupForm";
import DataTable from "@/components/DataTable";
import ExportButton from "@/components/ExportButton";
import Filtration, { FilterCondition } from "@/components/Filtration";
import DeleteModal from "@/components/forms/DeleteModal";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { useToast } from "@/hooks/use-toast";
import { contactGroupService } from "@/services/api/contactGroupService";
import contactService from "@/services/api/contactService";
import { ContactGroup } from "@/types/types";
import { set } from "date-fns";
import { PlusIcon, Table } from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useState } from "react";

export default function Groups() {
  const [groups, setGroups] = useState<ContactGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isGroupFormOpen, setIsGroupFormOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentGroup, setCurrentGroup] = useState<ContactGroup | null>(null);
  const [deletingGroupId, setDeletingGroupId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<FilterCondition[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ContactGroup | null>(null);
  const [isSearching, setIsSearching] = useState(false);


  // Form feedback
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const { toast } = useToast();
  const router = useRouter();
  

  const handleFilterChange = (newFilters: FilterCondition[]) => {
    console.log("Applying filters:", newFilters);
    setFilters(newFilters);
    // Optionally reset to first page when filters change
    setCurrentPage(1);
  };
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const fetchGroups =  useCallback(async () => {
    setLoading(true);
    try {

      const response = await contactService.getContactGroups({
        currentPage,
        searchTerm,
        filters,
      });
      setGroups(response.data);
      setTotalPages(response.pagination.last_page);
      setTotalElements(response.pagination.total);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch groups",
        className : "bg-red-500 text-white",
      });
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, filters, searchTerm]);
  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const handleEdit = useCallback((group: ContactGroup) => {
    setEditingGroup(group);
    setIsOpen(true);
  }, []);

  const handleCreateGroup = async (groupData: Partial<ContactGroup>) => {
    // try {
    //   if(editingGroup){
    //     await contactGroupService.updateGroup(editingGroup.id!, groupData);
    //     toast({
    //       open: true,
    //       description: "Template updated successfully",
    //       className: "bg-green-500 text-white",
    //     });
    // }
    try {
      await contactGroupService.createGroup(groupData);
      toast({
        description: "Group created successfully",
        className: " bg-green-500 text-white",
      });

      setSuccessMessage("Group created successfully");
      closeModal();
      fetchGroups();
    } catch (error: any) {
    setError(error || "Failed to save group");
  }
  };
  const handleupdateGroup = async (groupData: Partial<ContactGroup>) => {
    if(!editingGroup?.id) return;
    try {
      await contactGroupService.updateGroup(editingGroup.id, groupData);
      closeModal();
      fetchGroups();


      toast({
        open: true,
        description: "Group updated successfully",
        className: "bg-green-500 text-white",
      });
      setSuccessMessage("Group updated successfully");
    } catch (error: any) {
    setError(error || "Failed to save group");
  }
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);

  };

  const openGroupModal = useCallback(() => {
    setError("");
    setSuccessMessage("");
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setError("");
    setSuccessMessage("");
    setIsOpen(false);
  }, []);

const handleDelete = async (groupId: number) => {

  setDeletingGroupId(groupId);
  setIsDeleteModalOpen(true);
  
} 
const confirmDelete = async () => {
  if(!deletingGroupId) return;

  try {

    await contactGroupService.deleteGroup(deletingGroupId);
    await fetchGroups();
    toast({
      description: "Group deleted successfully",
      className: " bg-green-500 text-white",
    });
    

  }catch(error: any) {
    toast({
      title: "Error",
      description: error.message || "Failed to delete group",
      variant: "destructive",
    });
  } finally {
    setIsDeleteModalOpen(false);
    setDeletingGroupId(null);
  }
}
  const handleView = useCallback((group: ContactGroup) => {
    console.log("Viewing group:", group);
    router.push(`/dashboard/contact/groups/${group.id}`);
   
  }, []);



  return (
    <div>
      <Breadcrumb pageName="Groups" />
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
        {/* Header */}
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
              <TableSearch placeholder="Search..." onSearch={handleSearch} />
            </div>

            <div className="relative inline-block text-left">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
                <Filtration
                  columns={columnsTemplate}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>

            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <ExportButton value="contact-groups" />
            </div>

            <button
              onClick={openGroupModal}
              className=" w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
            >
              <PlusIcon className="w-6 h-6 text-black-600" />
            </button>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <DataTable
            columns={columnsGroup}
            data={groups}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            handleView={handleView}

            searchTerm={searchTerm}
          />
        </div>
        {/* pagination */}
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
            <ContactGroupForm
            
              key={`group-modal-${editingGroup?.id || "new"}`}
              group={editingGroup}
              isOpen={true}
              closeModal={closeModal}
              onSubmit={editingGroup ? handleupdateGroup : handleCreateGroup}
              error={error}
              successMessage={successMessage}
              setError={setError}
              setSuccessMessage={setSuccessMessage}
            />
          )}

          {isDeleteModalOpen && (
          <DeleteModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Group"
          description={`Are you sure you want to delete ${groups.find(g => g.id === deletingGroupId)?.name}?`}
          />

          )}
        </div>
      </div>
    </div>
  );
}
