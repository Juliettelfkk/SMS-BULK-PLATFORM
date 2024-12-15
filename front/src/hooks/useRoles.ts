import { useState, useCallback } from 'react';
import rolesService from '@/services/api/rolesService';
import { toast } from '@/hooks/use-toast';
import { Role, RoleData } from '@/types/types';

export const useRoles = (currentPage: number, searchTerm: string) => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const currentPage = 1;
      const response = await rolesService.getRoles(currentPage , searchTerm );
      setRoles(response.data);
    } catch (error) {
      console.error('Failed to fetch roles:', error);
      toast({
        id: 'error',
        open: true,
        description: "Failed to fetch roles"
      });
    } finally {
      setLoading(false);
    }
  };

  const addRole = async (roleData : RoleData ) => {
    try {
      const response = await rolesService.createRole(roleData);
      setRoles(current => [...current, response.data]);
      toast({
        id: 'create',
        open : true  ,
        description: "Role created successfully"
      });
      return response.data;
    } catch (error : any) {
      toast({
        id : "role-error",
        open : true ,
        description: error.message || "Failed to create role"
      });
      throw error;
    }
  };

  const updateRole = async (id : number, roleData : RoleData) => {
    try {
      const response = await rolesService.updateRole(id, roleData);
      setRoles(current =>
        current.map(role => role.id === id ? response.data : role)
      );
      toast({
        id : "update",
        open : true  ,
        description: "Role updated successfully"
      });
      return response.data;
    } catch (error : any) {
      toast({
        id : "role-error",
        open : true  ,
        description: error.message || "Failed to update role"
      });
      throw error;
    }
  };

  const deleteRole = async (id : number) => {
    try {
      await rolesService.deleteRole(id);
      setRoles(current => current.filter(role => role.id !== id));
      toast({
        id : "delete",
        open : true  ,
        description: "Role deleted successfully"
      });
    } catch (error : any) {
      toast({
        id : "role-error",
        open : true  ,
        description: error.message || "Failed to delete role"
      });
      throw error;
    }
  };

  return {
    roles,
    loading,
    fetchRoles,
    addRole,
    updateRole,
    deleteRole
  };
};