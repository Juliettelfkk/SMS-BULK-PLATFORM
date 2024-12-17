"use client";
import { Permission, Role } from "@/types/types";
import type { TableColumn as Column, User } from "@/types/types";

export const columns: Column<Role>[] = [
  {
    header: "NAME",
    key: "name",
    render: (role: Role) => (
      <span className="font-medium text-gray-900">{role.name}</span>
    ),
    sortable: true,
  },
  {
    header: "DESCRIPTION",
    key: "description",
    render: (role: Role) => (
      <span className="text-gray-600">{role.description || "No description"}</span>
    ),
    sortable: true,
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
    sortable: true,
  },
  {
    header: "USERS COUNT",
    key: "users_count",
    render: (role: Role) => (
      <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
        {role.users_count || 0}
      </span>
    ),
    sortable : true
  },
  { header: "ACTIONS", key: "actions" , sortable: false},
];

export const columnsUser : Column<User>[] = [


    {
      header: "NAME",
      key: "name",
      render: (user: User) => (
        <div className="flex items-center space-x-3">
          <span className="font-medium text-gray-900">{user.name}</span>
        </div>
      ) , 
      sortable: true
    },

    {
      header: "EMAIL",
      key: "email" , 
      render: (user: User) => (
        <span className="text-gray-600">{user.email}</span>
      ) , 
      sortable: true

    },

    {
      header: "ROLE",
      key: "role.name", // Sort by the nested `role.name`
      render: (user: User) => {
        // console.log(user.role?.name); // acess the object role name
        return (
          <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            {user.role?.name || 'No Role'}
          </span>
        );
      }, },
    {
      header: "CREATED",
      key: "created_at",
      render: (user: User) => (
        <span className="text-gray-600">
          {new Date(user.created_at ?? '').toLocaleDateString()}      </span>
      ) ,
      sortable: true
    },
    { header: "ACTIONS", key: "actions" , sortable: false},
  ];

