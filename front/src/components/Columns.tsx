"use client";
import { ActivityLog } from "@/types/activityLogs";
import { Template } from "@/types/templateType";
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
      key: "role.name", 
      render: (user: User) => {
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

  export const columnsHistory: Column<ActivityLog>[] = [
    {
      header: "USER NAME",
      key: "user_name",
      render: (log: ActivityLog) => (
        <span className="font-medium text-gray-900">{log.user_name}</span>
      ),
      sortable: true,
    },
    {
      header: "ROLE",
      key: "role_name",
      render: (log: ActivityLog) => (
        <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
          {log.role_name}
        </span>
      ),
      sortable: true,
    },
    {
      header: "ACTION",
      key: "action",
      render: (log: ActivityLog) => (
        <span className="text-gray-600">{log.action}</span>
      ),
      sortable: true,
    },
    {
      header: "ENTITY",
      key: "entity",
      render: (log: ActivityLog) => (
        <span className="text-gray-600">{log.entity}</span>
      ),
      sortable: true,
    },
    {
      header: "CHANGE",
      key: "changes",
      render: (log: ActivityLog) => {
        const changes = log.changes.old && log.changes.new
          ? `From: ${log.changes.old.name} -> To: ${log.changes.new.name}`
          : 'No Changes';
        return <span className="text-gray-600">{changes}</span>;
      },
      sortable: false,
    },
    {
      header: "DATE",
      key: "performed_at",
      render: (log: ActivityLog) => (
        <span className="text-gray-600">
          {new Date(log.performed_at).toLocaleString()}
        </span>
      ),
      sortable: true,
    },
    { header: "ACTIONS", key: "actions" , sortable: false},

  ];

  export const columnsTemplate: Column<Template>[] = [
    {
      header: "NAME",
      key: "name",
      render: (template: Template) => (
        <span className="text-gray-600">{template.name}</span>
      ),
      sortable: true,
    },
    {
   header : "CONTENT",
   key : "content",
   render: (template: Template) => (
    <span className="text-gray-600">{template.content}</span>
   )
    } ,
    {
      header: "TYPE",
      key: "type",
      render: (template: Template) => (
        <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
          {template.type}
        </span>
      ),
      sortable: true,
    } ,
    {
        header : "VARIABLES",
        key : "variables",
        render: (template: Template) => (
          <span className="text-gray-600">
        {template.variables ? JSON.stringify(template.variables) : 'No Variables'}
          </span>
        )
    } ,
    {
      header : "LANGUAGE",
      key : "language",
      render: (template: Template) => (
        <span className="text-gray-600">{template.language}</span>
      ) , 
      sortable: true
    } ,
    {
      header : "CHARACTER COUNT",
      key : "character_count",
      render: (template: Template) => (
        <span className="text-gray-600">{template.character_count}</span>
      )
    } ,
    {
      header: "CREATED BY",
      key: "user_name",
      render: (template: Template) => (
        <span className="font-medium text-gray-900">{template.created_by}</span>
      ),
      sortable: true,
    } ,

    {
      header: "CREATED",
      key: "created_at",
      render: (template: Template) => (
        <span className="text-gray-600">
          {new Date(template.created_at ?? '').toLocaleDateString()}        </span>
      ),
      sortable: true,
    },
    { header: "ACTIONS", key: "actions" , sortable: false}
  ];
    