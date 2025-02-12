"use client";
import React, { useState, useEffect, useCallback } from "react";
import UserForm from "@/components/forms/UserForm";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import userService from "@/services/api/userService";
import { useToast } from "@/hooks/use-toast";
import { Role, User } from "@/types/types";
import DataTable from "@/components/DataTable";
import { columnsUser } from "@/components/Columns";
import DeleteModal from "@/components/forms/DeleteModal";
import { PlusIcon, UserPlus } from "lucide-react";
import { FilterCondition, Filtration } from "@/components/Filtration";
import ExportButton from "@/components/ExportButton";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function Users() {
  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1); // Add state for total pages
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [filters, setFilters] = useState<FilterCondition[]>([]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (newFilters: FilterCondition[]) => {
    console.log("Applying filters:", newFilters);
    setFilters(newFilters);
    // Optionally reset to first page when filters change
    setCurrentPage(1);
  };

  const fetchUsers = async () => {
    setLoading(true);

    try {
      const response = await userService.getUsers(
        currentPage,
        searchTerm,
        filters
      );

      setUsers(response.data);
      setRoles(response.roles);
      setTotalPages(response.pagination.last_page);
      setTotalElements(response.pagination.total);
    } catch (error : any) {
      toast({
        open: true,
        title: "Error",
        description: error.message || "Failed to fetch users",
        variant: "destructive",
      });
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, searchTerm, filters]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset current page when searching
  };

  //useCallBack for memoizing functions to avoid unnecessary re-renders
  const openModal = useCallback(() => {
    setEditingUser(null);
    setError("");
    setSuccessMessage("");
    setIsOpen(true);
  }, []);

  const closeModal = () => {
    setIsOpen(false);
    setError("");
    setSuccessMessage("");
  };
  const handleEdit = useCallback((user: User) => {
    setEditingUser(user);
    setIsOpen(true);
  }, []);

  const handleDelete = useCallback((userId: number) => {
    setUserToDelete(userId);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (userToDelete !== null) {
      try {
        await userService.deleteUser(userToDelete);
        toast({
          open: true,
          description: "User deleted successfully",
          className: "bg-green-500 text-white",
        });
        fetchUsers();
      } catch (error: any) {
        toast({
          open: true,
          title: "Error",
          description: error.message || "Failed to delete user",
          variant: "destructive",
        });
      } finally {
        setIsDeleteModalOpen(false);
        setUserToDelete(null);
      }
    }
  };

  const handleFormSubmit = async (userData: User) => {
    // Handle form submission (either update or create)
    try {
      if (editingUser && editingUser.id) {
        await userService.updateUser(editingUser.id, userData);
        // setSuccessMessage("User updated successfully");
        toast({
          open: true,
          description: "User updated successfully",
          className: "bg-green-600 text-white",
        });
        // toast.success('Operation successful!'); // Show toast after a short delay
      } else {
        // Create user
        await userService.createUser(userData);

        toast({
          open: true,
          description: "User created successfully",
          className: "bg-green-600 text-white",
        });
      }
      setSuccessMessage("User created successfully");
      closeModal();
      fetchUsers(); //this will update the table and total elements
    } catch (error: any) {
      console.log("Error :", error.message);
      setError(
        error.message || "Something went wrong. Please try again later."
      );
    }
  };

  return (
    <div className="">
    <Breadcrumb pageName="Users" />
      <div className="bg-white rounded-xl border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
             

      {/* Top */}
      <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
        {/* Title and Total Elements */}
        <div className="flex flex-col">
          <h1 className="hidden md:block text-lg font-semibold">Users</h1>
          <span className="hidden md:block text-default-400 text-small">
            Total {totalElements} records
          </span>
        </div>

        {/* right side */}
        <div className="flex  justify-end align-bottom md:flex-row items-center  gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="w-full sm:w-80">
            <TableSearch
              placeholder="Search by User or Email"
              onSearch={handleSearch}
            />
          </div>
          <div className="relative inline-block text-left">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <Filtration
                columns={columnsUser}
                onFilterChange={handleFilterChange}
              />
            </div>
          </div>

          <div className="relative inline-block text-left">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <ExportButton
                value='users'
              />
            </div>
          </div>

          <button
            onClick={openModal}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
          
            <UserPlus size={17}  className="text-black "/>
  
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <DataTable
          columns={columnsUser}
          data={users}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchTerm={searchTerm}
          filters={filters}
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

      {/* User Form Modal */}
      {isOpen && (
        <UserForm
          error={error}
          setError={setError}
          successMessage={successMessage}
          setSuccessMessage={setSuccessMessage}
          roles={roles}
          user={editingUser as User}
          closeModal={closeModal}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Modal */}
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        description="Are you sure you want to delete this user?"
      />
    </div>
    </div>
  
  );
}
