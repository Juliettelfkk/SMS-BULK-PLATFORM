"use client";
import React, { useState, useEffect } from "react";
import RoleForm from "@/components/forms/RoleForm";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import Image from "next/image";
import rolesService from "@/services/api/rolesService";
import { useToast } from "@/hooks/use-toast";
import type { Role, Permission, RoleData  , TableColumn as Column  } from "@/types/types";

const columns: Column<Role>[] = [
  {
    header: "NAME",
    key: "name",
    render: (role : Role) => (
      <span className="font-medium text-gray-900">{role.name}</span>
    ),
  },
  {
    header: "DESCRIPTION",
    key: "description",
    render: (role : Role) => (
      <span className="text-gray-600">{role.description || "No description"}</span>
    ),
  },
  {
    header: "PERMISSIONS",
    key: "permissions",
    render: (role : Role) => (
      <div className="flex flex-wrap gap-1.5">
        {role.permissions?.length ? (
          role.permissions.map((permission: Permission) => (
            <span
              key={permission.id}
              className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800"
            >
              {permission.name
                .replace(/_/g, " ")
                .replace(/\b\w/g, (l) => l.toUpperCase())}
            </span>
          ))
        ) : (
          <span className="text-gray-400 text-sm italic">No permissions</span>
        )}
      </div>
    ),
  },
  {
    header: "USERS COUNT",
    key: "users_count",
    render: (role : Role) => (
      <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
        {role.users_count || 0}
      </span>
    ),
  },
  { header: "ACTIONS", key: "actions" },
];

export default function Role() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = useState(1); // Add state for total pages

 

  const handlePageChange = (page : number) => {
    setCurrentPage(page);
  };

  const fetchRoles = async () => {
    setLoading(true);
    try {

      const response = await rolesService.getRoles(currentPage);
      setRoles(response.data);
      console.log("API Response fdfd:", response.data);


      setTotalPages(response.pagination.last_page); 
      console.log("Pagination:", response.pagination.last_page);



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

  }, [currentPage]);
 

  const openModal = () => {
    setEditingRole(null);
    setIsOpen(true);
  };

  const closeModal = () => setIsOpen(false);

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setIsOpen(true);
  };

  const handleDelete = async (roleId: number) => {
    if (window.confirm("Are you sure you want to delete this role?")) {
      try {
        await rolesService.deleteRole(roleId);
        await fetchRoles();
        toast({
          id: "delete",
          open: true,
          description: "Role deleted successfully",
        });
      } catch (error: any) {
        toast({
          id: "delete-error",
          open: true,
          title: "Error",
          description: error.message || "Failed to delete role",
          variant: "destructive",
        });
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
          description: "Role updated successfully",
        });
      } else {
        await rolesService.createRole(roleData); 
        toast({
          id: "create",
          open: true,
          description: "Role created successfully",
        });
      }
      await fetchRoles();
      setIsOpen(false);
      setEditingRole(null);
    } catch (error: any) {
      toast({
        id: "role-error",
        open: true,
        title: "Error",
        description: error.message || "Failed to save role",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="bg-white p-4 flex-1 rounded-md m-3 mt-0">
      {/* Top */}
      <div className="flex items-center justify-between pb-2">
        <h1 className="hidden md:block text-lg font-semibold">Roles</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-4 self-end">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <Image src="/images/filter.png" alt="filter" width={20} height={20} />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors">
              <Image src="/images/sort.png" alt="sorting" width={20} height={20} />
            </button>
            <button
              onClick={openModal}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 hover:bg-red-200 transition-colors"
            >
              <Image src="/images/plus.png" alt="add" width={14} height={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <Table data={roles} columns={columns} 
      loading={loading} onEdit={handleEdit} onDelete={handleDelete}/>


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
    </div>
  );
}
