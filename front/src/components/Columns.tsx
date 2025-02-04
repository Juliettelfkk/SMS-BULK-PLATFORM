"use client";
import { ActivityLog } from "@/types/activityLogs";
import { Template } from "@/types/templateType";
import { Permission, Role } from "@/types/types";
import type { TableColumn as Column, User } from "@/types/types";
import { Badge } from "./ui/badge";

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
      <span className="text-gray-600">
        {role.description || "No description"}
      </span>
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
    sortable: true,
  },
  { header: "ACTIONS", key: "actions", sortable: false },
];

export const columnsUser: Column<User>[] = [
  {
    header: "NAME",
    key: "name",
    render: (user: User) => (
      <div className="flex items-center space-x-3">
        <span className="font-medium text-gray-900">{user.name}</span>
      </div>
    ),
    sortable: true,
  },

  {
    header: "EMAIL",
    key: "email",
    render: (user: User) => <span className="text-gray-600">{user.email}</span>,
    sortable: true,
  },

  {
    header: "ROLE",
    key: "role.name",
    render: (user: User) => {
      return (
        <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
          {user.role?.name || "No Role"}
        </span>
      );
    },
  },
  {
    header: "CREATED",
    key: "created_at",
    render: (user: User) => (
      <span className="text-gray-600">
        {new Date(user.created_at ?? "").toLocaleDateString()}{" "}
      </span>
    ),
    sortable: true,
  },
  { header: "ACTIONS", key: "actions", sortable: false },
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
      <Badge
      className={
        log.action === "Created"
          ? "bg-green-100 text-green-800"
          : log.action === "Updated"
          ? "bg-blue-100 text-blue-800"
          : "bg-red-100 text-red-800"
      }
    >
      {log.action}
    </Badge>    ),
    sortable: true,
  },
  {
    header: "Modified",
    key: "entity_type",
    render: (log: ActivityLog) => (
      <span className="text-gray-600">{log.entity_type}</span>
    ),
    sortable: true,
  },

  // {
  //   header: "CHANGES",
  //   key: "changes",
  //   render: (log: ActivityLog) => {
  //     const { old, new: newData } = log.changes;

  //     // Helper function to format and compare values
  //     const formatValue = (value: any) => {
  //       // Handle different types of values
  //       if (value === null || value === undefined) return 'N/A';
  //       if (typeof value === 'object') return JSON.stringify(value);
  //       return String(value);
  //     };

  //     // If no changes or null data, show a generic message
  //     if (!old && !newData) {
  //       return (
  //         <span className="text-gray-600">
  //           {log.action} {log.entity} by {log.user_email}
  //         </span>
  //       );
  //     }

  //     // Handle special cases like creation or deletion
  //     if (!old) {
  //       return (
  //         <div className="text-gray-600 space-y-2">
  //           <p className="text-sm font-medium">
  //             <strong>{log.user_email} has <span className="text-green-500">created</span> new {log.entity} </strong> 
  //           </p>
  //           {/* <ul className="space-y-1">
  //             {Object.entries(newData || {}).map(([key, value]) => (
  //               <li key={key} className="text-sm">
  //                 <span className="font-medium">{key}</span>:{" "}
  //                 <span className="text-green-500">"{formatValue(value)}"</span>
  //               </li>
  //             ))}
  //           </ul> */}
  //         </div>
  //       );
  //     }

  //     // Handle deletion
  //     if (!newData) {
  //       return (
  //         <div className="text-gray-600 space-y-2">
  //           <p className="text-sm font-medium">
  //             <strong>{log.user_email} <span className="text-red-500 ">deleted</span>  {log.entity} </strong>
  //           </p>
  //           {/* <ul className="space-y-1">
  //             {Object.entries(old).map(([key, value]) => (
  //               <li key={key} className="text-sm">
  //                 <span className="font-medium">{key}</span>:{" "}
  //                 <span className="text-red-500 line-through">"{formatValue(value)}"</span>
  //               </li>
  //             ))}
  //           </ul> */}
  //         </div>
  //       );
  //     }

  //     // Compare old and new data, highlighting changes
  //     const changedFields = Object.keys(newData)
  //       .filter(key => {
  //         // Exclude timestamp fields that are constantly changing
  //         const excludedFields = ['updated_at', 'created_at'];
  //         if (excludedFields.includes(key)) return false;
    

  //         // Compare values, handling nested objects and arrays
  //         const oldValue = old[key as keyof typeof old];
  //         const newValue = newData[key as keyof typeof newData];
          
  //         // Deep comparison
  //         return JSON.stringify(oldValue) !== JSON.stringify(newValue);
  //       });

  //     // If no significant changes found
  //     if (changedFields.length === 0) {
  //       return (
  //         <span className="text-gray-600">
  //           No significant changes in {log.entity}
  //         </span>
  //       );
  //     }

  //     return (
  //       <div className="text-gray-600 space-y-2">
  //         <p className="text-sm font-medium">
  //           Changes made by <strong>{log.user_email}</strong>:
  //         </p>
  //         <ul className="space-y-1">
  //           {changedFields.map((field, index) => {
  //             const oldValue = old[field as keyof typeof old];
  //             const newValue = newData[field as keyof typeof newData];

  //             return (
  //               <li key={index} className="text-sm">
  //                 <span className="font-medium">{field}</span>:{" "}
  //                 <span>
  //                   From <span className="text-red-500 line-through">"{formatValue(oldValue)}"</span> → To{" "}
  //                   <span className="text-green-500">"{formatValue(newValue)}"</span>
  //                 </span>
  //               </li>
  //             );
  //           })}
  //         </ul>
  //       </div>
  //     );
  //   },
  //   sortable: false,
  // },
  {
    header: "CHANGES",
    key: "changes",
    render: (log: ActivityLog) => {
      const { old, new: newData } = log.changes;
  
      // Helper function to format and compare values
      const formatValue = (value: any) => {
        // Handle different types of values
        if (value === null || value === undefined) return 'N/A';
        if (typeof value === 'object') return JSON.stringify(value);
        return String(value);
      };
  
      // If no changes or null data, show a generic message
      if (!old && !newData) {
        return (
          <span className="text-gray-600">
            {log.action} {log.entity_type} by {log.user_email}
          </span>
        );
      }
  
      // Handle special cases like creation or deletion
      if (!old) {
        return (
          <div className="text-gray-600 space-y-2">
            <p className="text-sm font-medium">
              <strong>{log.user_email} has <span className="text-green-500">created</span> new {log.entity_type} </strong> 
            </p>
          </div>
        );
      }
  
      // Handle deletion
      if (!newData) {
        return (
          <div className="text-gray-600 space-y-2">
            <p className="text-sm font-medium">
              <strong>{log.user_email} </strong>
                deleted<strong>  {log.entity_type} </strong>
            </p>
          </div>
        );
      }
  
      const changedFields = Object.keys(newData)
        .filter(key => {
          // Exclude timestamp fields that are constantly changing
          const excludedFields = ['updated_at', 'created_at'];
          if (excludedFields.includes(key)) return false;
  
          const oldValue = old[key as keyof typeof old];
          const newValue = newData[key as keyof typeof newData];
  
          return JSON.stringify(oldValue) !== JSON.stringify(newValue);
        });
  
      
      if (changedFields.length === 0) {
        return (
          <span className="text-gray-600">
            No significant changes in {log.entity_type}
          </span>
        );
      }
  
      return (
        <div className="text-gray-600 space-y-2">
          <p className="text-sm font-medium">
          <strong>{log.user_email} </strong> has updated  <strong> {log.entity_type} </strong> 
          </p>
          {/* <ul className="space-y-1">
            {changedFields.map((field, index) => {
              const oldValue = old[field as keyof typeof old];
              const newValue = newData[field as keyof typeof newData];
  
              // Handle password field specifically
              if (field === 'password') {
                return (
                  <li key={index} className="text-sm">
                    <span className="font-medium">{field}</span>:{" "}
                    <span className="text-gray-500">Password changed</span>
                  </li>
                );
              }
  
              return (
                <li key={index} className="text-sm">
                  <span className="font-medium">{field}</span>:{" "}
                  <span>
                    From <span className="text-red-500 line-through">"{formatValue(oldValue)}"</span> → To{" "}
                    <span className="text-green-500">"{formatValue(newValue)}"</span>
                  </span>
                </li>
              );
            })}
          </ul> */}
        </div>
      );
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
  {
    header: "ACTIONS",
    key: "actions",
    // render: (log: ActivityLog) => (
    //   <button className="text-blue-500 hover:text-blue-700">View Details</button>
      
    // ),
    sortable: false,
  },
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
    header: "CONTENT",
    key: "content",
    render: (template: Template) => (
      <span className="text-gray-600">{template.content}</span>
    ),
  },
  {
    header: "TYPE",
    key: "type",
    render: (template: Template) => (
      <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
        {template.type}
      </span>
    ),
    sortable: true,
  },
  {
    header: "VARIABLES",
    key: "variables",
    render: (template: Template) => (
      <span className="text-gray-600">
        {template.variables && template.variables.length > 0
          ? Object.values(template.variables).join(", ")
          : "No Variables"}
      </span>
    ),
  },
  {
    header: "LANGUAGE",
    key: "language",
    render: (template: Template) => (
      <span className="text-gray-600">{template.language}</span>
    ),
    sortable: true,
  },
  {
    header: "CHARACTER COUNT",
    key: "character_count",
    render: (template: Template) => (
      <span className="text-gray-600">{template.character_count}</span>
    ),
  },
  {
    header: "CREATED BY",
    key: "created_by",
    render: (template: Template) => (
      <span className="text-gray-600">{template.created_by}</span>
    ),
    sortable: true,
  },
  {
    header: "CREATED EMAIL",
    key: "created_email",
    render: (template: Template) => (
      <span className="text-gray-600">{template.created_email}</span>
    ),
    sortable: true,
  },
  {
    header: "DATE",
    key: "created_at",
    render: (template: Template) => (
      <span className="text-gray-600">
        {new Date(template.created_at ?? "").toLocaleDateString()}{" "}
      </span>
    ),
    sortable: true,
  },
  { header: "ACTIONS", key: "actions", sortable: false },
];

