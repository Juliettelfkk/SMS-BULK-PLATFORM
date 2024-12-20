"use client";
import React, { useState, useEffect, useCallback } from "react";
import UserForm from "@/components/forms/UserForm";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import Image from "next/image";
import userService from "@/services/api/userService";
import { useToast } from "@/hooks/use-toast";
import { Role, User } from "@/types/types";
import { serialize } from "v8";
import DataTable from "@/components/DataTable";
import { columnsUser } from "@/components/Columns";
import DeleteModal from "@/components/forms/DeleteModal";
import DropdownButton from "@/components/DropdownButton";

export default function Users() {
  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = useState(1); // Add state for total pages
  const [totalElements, setTotalElements] = useState(0); 
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [roles, setRoles] = useState<Role[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);

  const fetchUsers = async () => {
    try {
      const response = await userService.getUsers(currentPage, searchTerm);
      setUsers(response.data);
      setRoles(response.roles);
      
      setTotalPages(response.pagination.last_page);
      // console.log ("total pages:", response.pagination.last_page);
      setTotalElements(response.pagination.total);
    } catch (error) {
      toast({
        id: "error",
        open: true,
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, searchTerm]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset current page when searching
  };

  //useCallBack for memoizing functions to avoid unnecessary re-renders
  const openModal = useCallback(() => {
    setEditingUser(null);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => setIsOpen(false), []);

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
          id: "delete",
          open: true,
          description: "User deleted successfully",
          className: "bg-red-600 text-white",
        });
      } catch (error: any) {
        toast({
          id: "delete-error",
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


  // const handleDelete = async (userId: number) => {
  //   if (window.confirm('Are you sure you want to delete this user?')) {
  //     try {
  //       await userService.deleteUser(userId);
  //       toast({
  //         id: "delete",
  //         open: true,
  //         description: "User deleted successfully",
  //         className: "bg-red-600 text-white",
  //       });
  //     } catch (error: any) {
  //       toast({
  //         id: "delete-error",
  //         open: true,
  //         title: "Error",
  //         description: error.message || "Failed to delete user",
  //         variant: "destructive",
  //       });
  //     }
  //   }
  // };
  const handleFormSubmit = async (userData: User) => {
    // Logic for submitting the form (either update or create)
    try {
      setError('');
      setSuccessMessage('');
      //check if user is being edited 
      if (editingUser && editingUser.id) {
        await userService.updateUser(editingUser.id, userData);
        toast({
          id: "update",
          open: true,
          description: "User updated successfully",
          className: "bg-green-600 text-white",
        });
      } else {
        //check if user is being created
        await userService.createUser(userData);
        setSuccessMessage('User created successfully');

        toast({
          id: "create",
          open: true,
          description: "User created successfully",
          className: "bg-green-600 text-white",
        });


      }
      setIsOpen(false);
      setEditingUser(null);
    } catch (error: any) {
      console.log("handleFormSubmit error", error);
      setError(error.message || 'An unexpected error occurred');
      setSuccessMessage('');

    }


  };
  const toggleDropdown = () => {
    setIsDropdownVisible(!isDropdownVisible);
  };


  return (
    <div className="bg-white p-4 flex-1 rounded-md m-3 mt-0">
    {/* Top */}
    <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
      <div className="flex items-center gap-2">
        {/* Title and Total Elements */}
        <h1 className="hidden md:block text-lg font-semibold">Users</h1>
        <span className="text-default-400 text-small text-gray-500">Total {totalElements}</span>
      </div>
      <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
        {/* Search Bar */}
        <div className="w-full sm:w-80">
          <TableSearch placeholder="Search by User or Email" onSearch={handleSearch} />
        </div>
  
        {/* Add Button */}
        <button
          onClick={openModal}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
        >
          <Image src="/images/plus.png" alt="add" width={14} height={14} />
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
      />
    </div>
  
    {/* Pagination */}
    <div className="mt-4 flex justify-center">
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => setCurrentPage(page)}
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
  
  );
}