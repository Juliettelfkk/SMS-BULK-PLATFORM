import { Permission, Role } from "@/types/types";
import type { TableColumn as Column } from "@/types/types";

export const columns: Column<Role>[] = [
  {
    header: "NAME",
    key: "name",
    render: (role: Role) => (
      <span className="font-medium text-gray-900">{role.name}</span>
    ),
  },
  {
    header: "DESCRIPTION",
    key: "description",
    render: (role: Role) => (
      <span className="text-gray-600">{role.description || "No description"}</span>
    ),
  },
  {
    header: "PERMISSIONS",
    key: "permissions",
    render: (role: Role) => (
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
    render: (role: Role) => (
      <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
        {role.users_count || 0}
      </span>
    ),
  },
  { header: "ACTIONS", key: "actions" },
];