"use client";

import React, { useState, useEffect } from "react";

type Permission = {
  id: string;
  label: string;
};

type Role = {
  id?: number;
  name?: string;
  description?: string;
  permissions?: number[]; // Updated to `number[]` for consistency with IDs
};

type RoleFormProps = {
  role?: Role;
  closeModal: () => void;
  onSubmit: (formData: {
    name: string;
    description: string;
    permissions: number[]; // Changed from [] to number[] for type clarity
  }) => Promise<void>;
};

export default function RoleForm({ role, onSubmit, closeModal }: RoleFormProps) {
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    permissions: number[]; // Updated type
  }>({
    name: "",
    description: "",
    permissions: [],
  });

  const permissions: Permission[] = [
    { id: "1", label: "Create Content" },
    { id: "2", label: "Edit Content" },
    { id: "3", label: "Delete Content" },
    { id: "4", label: "Manage Users" },
  ];

  useEffect(() => {
    if (role) {
      setFormData({
        name: role.name || "",
        description: role.description || "",
        permissions: role.permissions || [],
      });
    }
  }, [role]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-8 rounded-lg w-1/3">
        <h2 className="text-xl font-semibold mb-4">
          {role ? "Edit Role" : "Create Role"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Role Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>

          <div>
            <input
              type="text"
              placeholder="Description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>

          <div>
            <h3 className="font-semibold mb-2">Permissions</h3>
            <div className="grid grid-cols-2 gap-2">
              {permissions.map((permission) => (
                <label
                  key={permission.id}
                  className="flex items-center space-x-2"
                >
                  <input
                    type="checkbox"
                    checked={formData.permissions.includes(Number(permission.id))}
                    onChange={(e) => {
                      const newPermissions = e.target.checked
                        ? [...formData.permissions, Number(permission.id)]
                        : formData.permissions.filter(
                            (p) => p !== Number(permission.id)
                          );
                      setFormData({ ...formData, permissions: newPermissions });
                    }}
                    className="form-checkbox"
                  />
                  <span>{permission.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-between mt-4">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 bg-gray-400 text-white rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              {role ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
