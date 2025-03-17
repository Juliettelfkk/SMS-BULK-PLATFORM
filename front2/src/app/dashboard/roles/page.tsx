"use client";
import React, { useState, useEffect, useCallback } from "react";
import RoleForm from "@/components/forms/RoleForm";
import Pagination from "@/components/Pagination";
import TableSearch from "@/components/TableSearch";
import Image from "next/image";
import rolesService from "@/services/api/rolesService";
import { useToast } from "@/hooks/use-toast";
import type { Role, Permission, RoleData } from "@/types/types";
import { columns } from "@/components/Columns";
import DataTable from "@/components/DataTable";
import DeleteModal from "@/components/forms/DeleteModal";
import DropDownMenu from "@/components/ui/DropDownMenu";
import { CirclePlus, PlusIcon, SlidersHorizontalIcon } from "lucide-react";
import Filtration, { FilterCondition } from "@/components/Filtration";
import ExportButton from "@/components/ExportButton";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function Role() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<number | null>(null);
  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [filters, setFilters] = useState<FilterCondition[]>([]);

  const handleFilterChange = (newFilters: FilterCondition[]) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await rolesService.getRoles(
        currentPage,
        searchTerm,
        filters
      );
      setRoles(response.data);
      setPermissions(response.permissions);
      setTotalPages(response.pagination.last_page);
      setTotalElements(response.pagination.total); // Update total elements
    } catch (error: any) {
      toast({
        open: true,
        title: "Error",
        description: "Failed to fetch roles",
        className: "bg-red-500 text-white",
        duration: 3000,
        variant: "destructive",
      });
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, [currentPage, searchTerm, filters]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset to first page when searching
  };

  const openModal = useCallback(() => {
    setEditingRole(null);
    setError("");
    setSuccessMessage("");
    setIsOpen(true);
  }, []);

  const closeModal = () => {
    setIsOpen(false);
    setError("");
    setSuccessMessage("");
  };

  const handleEdit = useCallback((role: Role) => {
    setEditingRole(role);
    setIsOpen(true);
  }, []);

  const handleDelete = useCallback(async (roleId: number) => {
    setRoleToDelete(roleId);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (roleToDelete !== null) {
      try {
        await rolesService.deleteRole(roleToDelete!);
        toast({
          open: true,
          className: "bg-green-600 text-white",
          description: "Role deleted successfully",
        });
        fetchRoles();
      } catch (error: any) {
        toast({
          open: true,
          title: "Error",
          description: error.message || "You can't delete this role",
          className: "bg-red-500 text-white",
          variant: "destructive",
        });
      } finally {
        setIsDeleteModalOpen(false);
        setRoleToDelete(null);
      }
    }
  };

  const handleFormSubmit = async (roleData: RoleData) => {
    try {
      if (editingRole) {
        await rolesService.updateRole(editingRole.id, roleData);
        toast({
          open: true,
          className: "bg-green-600 text-white",
          description: "Role updated successfully",
        });
      } else {
        await rolesService.createRole(roleData);
        toast({
          open: true,
          className: "bg-green-600 text-white",
          description: "Role created successfully",
        });
      }

      setSuccessMessage("Role created successfully");
      closeModal();
      fetchRoles(); //this will update the table and total elements
    } catch (error: any) {
      console.log("error message:", error.message);
      setError(
        error.message || "Something went wrong. Please try again later."
      );
    }
  };

  return (   
    <div className="roles">
    <Breadcrumb pageName="Role" />
      <div className="bg-white rounded-xl border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
      <div className="flex flex-col md:flex-row items-center justify-between pb-2 gap-4">
        <div className="flex flex-col">
          <h1 className="hidden md:block text-lg font-semibold">Roles</h1>
          <span className="hidden md:block text-default-400 text-small">
            Total {totalElements} records
          </span>
        </div>

        <div className="flex  justify-end align-bottom md:flex-row items-center  gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="w-full sm:w-80 ">
            <TableSearch
              placeholder="Search by Role or Description ..."
              onSearch={handleSearch}
            />
          </div>

          <div className="relative inline-block text-left">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <Filtration
                columns={columns}
                onFilterChange={handleFilterChange}
              />
            </div>
          </div>
          <div className="relative inline-block text-left">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <ExportButton value="roles" />
            </div>
          </div>
          {/* Add Button */}
          <button
            onClick={openModal}
            className=" w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
          >
            <PlusIcon className="w-6 h-6 text-black-600" />
            
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <DataTable
          data={roles}
          columns={columns}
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
          onPageChange={(page) => setCurrentPage(page)}
          setLoading={setLoading}
        />
      </div>

      {/* Role Form Modal */}
      {isOpen && (
        <RoleForm
          error={error}
          setError={setError}
          successMessage={successMessage}
          setSuccessMessage={setSuccessMessage}
          role={editingRole ?? undefined}
          closeModal={closeModal}
          onSubmit={handleFormSubmit}
          permissions={permissions}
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
    </div>
  );
}
