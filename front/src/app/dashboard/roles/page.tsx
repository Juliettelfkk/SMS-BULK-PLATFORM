"use client";
import React, { useState, useEffect, useCallback } from "react";
import RoleForm from "@/components/forms/RoleForm";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import Image from "next/image";
import rolesService from "@/services/api/rolesService";
import { useToast } from "@/hooks/use-toast";
import type { Role, Permission, RoleData, } from "@/types/types";
import { columns } from "@/components/Columns";
import { useDashboard } from "@/hooks/useDashboard";
import DataTable from "@/components/DataTable";
import DeleteModal from "@/components/forms/DeleteModal";


export default function Role() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
    const { stats } = useDashboard();
    const [isDeleteModalOpen , setIsDeleteModalOpen] = useState(false);
    const [roleToDelete , setRoleToDelete] = useState<number | null>(null) ;
  

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await rolesService.getRoles(currentPage, searchTerm);
      // console.log("API Response:", searchTerm);
      setRoles(response.data);
      setTotalPages(response.pagination.last_page);
    } catch (error: any) {
      toast({
        id: "error",
        open: true,
        title: "Error",
        description: "Failed to fetch roles",

        variant: "destructive",
      });
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, [currentPage, searchTerm]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset to first page when searching
  };

  const openModal = () => {
    setEditingRole(null);
    setIsOpen(true);
  };

  const closeModal = () => setIsOpen(false);

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setIsOpen(true);
  };

  // const handleDelete = async (roleId: number) => {
  //   if (window.confirm("Are you sure you want to delete this role?")) {
  //     try {
  //       console.log(`Attempting to delete role with ID: ${roleId}`);

  //       await rolesService.deleteRole(roleId);
  //       await fetchRoles();
  //       toast({
  //         id: "delete",
  //         open: true,
  //         className: "bg-green-600 text-white",
  //         description: "Role deleted successfully",


  //       });
  //     } catch (error: any) {
  //       toast({
  //         id: "delete-error",
  //         open: true,
  //         title: "Error",
  //         description: error.message || "Failed to delete role",
  //         variant: "destructive",
  //       });
  //     }
  //   }
  // };
const handleDelete = useCallback (async (roleId: number) => {
  setRoleToDelete(roleId);
  setIsDeleteModalOpen(true);
  console.log(`Attempting to delete role with ID: ${roleId}`);
} , []) ;

const confirmDelete = async () => {
  if (roleToDelete !== null) {
    try {
      await rolesService.deleteRole(roleToDelete!);
      await fetchRoles();
      toast({
        id: "delete",
        open: true,
        className: "bg-green-600 text-white",
        description: "Role deleted successfully",
      });
    } catch (error: any) {
      toast({
        id: "delete-error",
        open: true,
        title: "Error",
        description: error.message || "You can't delete this role",
        variant: "destructive",
      });
    } finally {
      setIsDeleteModalOpen(false);
      setRoleToDelete(null) ;
    }
  }
 
};


  const handleFormSubmit = async (roleData: RoleData) => {
    try {
      if (editingRole) {
        await rolesService.updateRole(editingRole.id, roleData);
        toast({
          id: "update",
          open: true,
          className: "bg-green-600 text-white",
          description: "Role updated successfully",
        });
      } else {
        await rolesService.createRole(roleData);
        toast({
          id: "create",
          open: true,
          className: "bg-green-600 text-white",
          description: "Role created successfully",
        });
      }
      await fetchRoles();
      setIsOpen(false);
      setEditingRole(null);
    } catch (error: any) {
      //handle missing fields
      if (!roleData.name  || !roleData.permissions) {
        toast({
          id: "missing-fields",
          open: true,
          title: "Missing Information",
          description: "Please fill in all the required fields",
          variant: "destructive",
          className: "bg-red-600 text-white",
        });
        return;
      }

      if (error.response?.data?.message) {
        // Handle API validation errors (e.g., email already taken)

        toast({
          id: "Role error",
          open: true,
          title: "Error",
          description: error.response?.data?.message || "Failed to save Role",
          variant: "destructive",
          className: "bg-red-600 text-white",
        });

      } else {
        //handle other errors (network errors, etc.)

        toast({
          id: "server error",
          open: true,
          title: "Unexpected Error",
          description: "Something went wrong while saving the user. Please try again later.",
          className: "bg-red-600 text-white",
          variant: "destructive"
        });
      }
    }
  };

  return (
    <div className="bg-white p-4 flex-1 rounded-md  m-3 mt-0">
      {/* Top */}
      <div className="flex items-center justify-between pb-2">
      <div className="flex items-center gap-2">
      <h1 className="hidden md:block text-lg font-semibold">Roles</h1>
      <span className="ml-2 text-default-400 text-small text-gray-500">Total {stats.totalRoles} </span>
</div>

        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <div className="w-full sm:w-80 ">
            <TableSearch
              placeholder="Search by Role or Description ..."
              onSearch={handleSearch}
            />
          </div>
          <button
            onClick={openModal}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
          >
            <Image src="/images/plus.png" alt="add" width={14} height={14} />
          </button>
        </div>
      </div>

      {/* Table */}
      <DataTable
        data={roles}
        columns={columns}
        loading={loading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchTerm={searchTerm}
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />

      {/* Role Form Modal */}
      {isOpen && (
        <RoleForm
          role={editingRole ?? undefined}
          closeModal={closeModal}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Delete Modal */}
      <DeleteModal
      isOpen={isDeleteModalOpen}
      onClose={() => setIsDeleteModalOpen(false)}
      onConfirm={confirmDelete}
      description="Are you sure you want to delete this Role"
      />
    </div>
  );
}