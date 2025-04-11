"use client";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Permission, Role } from "@/types/types";

type RoleFormProps = {
  role?: Role;
  closeModal: () => void;
  onSubmit: (formData: {
    name: string;
    description: string;
    permissions: number[];
  }) => Promise<void>;
  error: string;
  successMessage: string;
  setError: React.Dispatch<React.SetStateAction<string>>;
  setSuccessMessage: React.Dispatch<React.SetStateAction<string>>;
  permissions: Permission[];
};

export default function RoleForm({ 
  role, 
  closeModal, 
  onSubmit, 
  error, 
  successMessage, 
  setError, 
  setSuccessMessage, 
  permissions 
}: RoleFormProps) {
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    permissions: number[];
  }>({
    name: "",
    description: "",
    permissions: []
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [permissionFilter, setPermissionFilter] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    setError("");
    setSuccessMessage("");
    if (role) {
      setFormData({
        name: role.name || "",
        description: role.description || "",
        permissions: role.permissions?.map((p) => p.id) || []
      });
    }
  }, [role, setError, setSuccessMessage]);

  const handlePermissionToggle = (permissionId: number) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter((id) => id !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setError('');

    if (formData.permissions.length === 0) {
      setError("Please select at least one permission");
      return;
    }
  
    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error : any) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  };

  // Filter permissions based on the search term
  const filteredPermissions = permissions.filter(
    permission => 
      permission.name.toLowerCase().includes(permissionFilter.toLowerCase()) ||
      (permission.description && permission.description.toLowerCase().includes(permissionFilter.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 p-6 shadow-xl max-h-[calc(100vh-4rem)] overflow-auto">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {role ? 'Edit Role' : 'Create New Role'}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {role ? 'Modify role details' : 'Add a new role to the system'}
          </p>
        </div>
        {(successMessage && !error) && (
          <div className="bg-green-100 text-green-800 p-2 rounded-md mb-4">
            {successMessage}
          </div>
        )}
        {(error && !successMessage) && (
          <div className="bg-red-100 text-red-800 p-2 rounded-md mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Role Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Enter role name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Enter role description"
              rows={3}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Permissions</label>
              <div className="relative">
                <input
                  type="text"
                  value={permissionFilter}
                  onChange={(e) => setPermissionFilter(e.target.value)}
                  placeholder="Filter permissions..."
                  className="w-full px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                {permissionFilter && (
                  <button
                    type="button"
                    onClick={() => setPermissionFilter("")}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
            <div className="border border-gray-200 rounded-md p-4 max-h-[40vh] overflow-y-auto">
              {filteredPermissions.length === 0 ? (
                <div className="text-sm text-gray-500 text-center py-2">
                  {permissions.length === 0 
                    ? "No permissions available" 
                    : "No permissions match your filter"}
                </div>
              ) : (
                filteredPermissions.map((permission : Permission) => (
                  <label 
                    key={permission.id} 
                    className="flex items-center gap-2 py-2 hover:bg-gray-50 px-2 rounded-md cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={formData.permissions.includes(permission.id)}
                      onChange={() => handlePermissionToggle(permission.id)}
                      className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700">{permission.name}</span>
                      {permission.description && <p className="text-xs text-gray-500">{permission.description}</p>}
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-4 border-t gap-y-2">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 flex-grow sm:flex-grow-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex-grow sm:flex-grow-0"
            >
              {loading ? "Saving..." : role ? "Update Role" : "Create Role"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}