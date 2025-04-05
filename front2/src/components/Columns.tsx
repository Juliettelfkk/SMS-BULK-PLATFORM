"use client";
import { ActivityLog } from "@/types/activityLogs";
import { Template } from "@/types/templateType";
import { Permission, Role } from "@/types/types";
import cronstrue from "cronstrue";
import type {
  TableColumn as Column,
  Contact,
  ContactGroup,
  TableColumn,
  User,
} from "@/types/types";
import { Badge } from "./ui/badge";
import Link from "next/link";
import {
  Eye,
  EyeIcon,
  PencilIcon,
  Shield,
  ShieldAlert,
  Trash,
  TrashIcon,
} from "lucide-react";
import { Campagne, CampagneType } from "@/types/campagne";
import { InstantSMS } from "@/services/api/instantSmsService";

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
export const columnsContact: TableColumn<Contact>[] = [
  {
    header: "NAME",
    key: "full_name",
    render: (contact: Contact) => (
      <span className="font-medium text-gray-900">
        {contact.full_name || "N/A"}
      </span>
    ),
    sortable: true,
  },
  {
    header: "EMAIL",
    key: "email",
    render: (contact: Contact) => (
      <span className="text-gray-600">{contact.email || "N/A"}</span>
    ),
    sortable: true,
  },
  {
    header: "PHONE",
    key: "phone_number",
    render: (contact: Contact) => (
      <span className="text-gray-600">{contact.phone_number}</span>
    ),
    sortable: true,
  },
  {
    header: "ADDRESS",
    key: "address",
    render: (contact: Contact) => (
      <span className="text-gray-600">{contact.address || "N/A"}</span>
    ),
    sortable: true,
  },
  {
    header: "GROUPS",
    key: "groups",
    render: (contact: Contact) => (
      <div className="flex flex-wrap gap-1">
        {contact.groups && contact.groups.length > 0 ? (
          contact.groups.map((group) => (
            <Badge key={group.id} variant="secondary" className="text-xs">
              {group.name}
            </Badge>
          ))
        ) : (
          <span className="text-gray-400 text-sm">No groups</span>
        )}
      </div>
    ),
    sortable: false,
  },
  {
    header: "STATUS",
    key: "blacklisted",
    render: (contact: Contact) => (
      <div className="flex items-center">
        {contact.blacklisted ? (
          <div className="flex items-center text-red-600">
            <ShieldAlert className="w-4 h-4 mr-1" />
            <span className="text-sm">Blacklisted</span>
          </div>
        ) : (
          <div className="flex items-center text-green-600">
            <Shield className="w-4 h-4 mr-1" />
            <span className="text-sm">Active</span>
          </div>
        )}
      </div>
    ),
    sortable: true,
  },
  { header: "ACTIONS", key: "actions", sortable: false },
];

export const columnsFiles: TableColumn<File>[] = [
  {
    header: "FILE NAME",
    key: "original_filename", // Changed from file_name to match API response
    sortable: true,
  },
  {
    header: "TOTAL CONTACTS", // Added field from API response
    key: "total_contacts",
    sortable: true,
  },
  {
    header: "IMPORTED AT",
    key: "created_at",
    render: (file: any) => (
      <span>{new Date(file.created_at).toLocaleString()}</span>
    ),
    sortable: true,
  },
  {
    header: "ACTIONS",
    key: "actions",
    render: (file: any) => (
      <div className="flex items-center gap-2">
        <Eye className="w-5 h-5 text-blue-600 hover:text-blue-800 transition-colors cursor-pointer" />
        <Trash className="w-5 h-5 text-red-600 hover:text-red-800 transition-colors cursor-pointer" />
      </div>
    ),
    sortable: false,
  },
];
export const columnsCampagne: Column<Campagne>[] = [
  {
    header: "NAME",
    key: "name",
    render: (campagne: Campagne) => (
      <span className="font-medium text-gray-900">{campagne.name}</span>
    ),
    sortable: true,
  },
  {
    header: "CONTENT",
    key: "content",
    render: (campagne: Campagne) => (
      <span className="text-gray-600">
        {campagne.content || "No content"}
      </span>
    ),
    sortable: true,
  },
  {
    header: "TYPE",
    key: "type.name",
    render: (campagne: Campagne) => (
      <span
        className={`px-3 py-1 rounded-full ${
          campagne.type?.name
            ? "bg-green-200 text-green-800" // Green rounded badge if type exists
            : "bg-gray-200 text-gray-600" // Gray badge if no type
        }`}
      >
        {campagne.type?.name || "No type"}
      </span>
    ),
  },
  //  {
  //   header : "CONTACTS",
  //   key : "contacts_count",
  //   render: (campagne: Campagne) => (
  //     <span className="text-gray-600">{campagne.contacts?.length}</span>
  //   ),
  //   sortable: true
  //  }

  {
    header: "TEMPLATE",
    key: "template.name",
    render: (campagne: Campagne) => (
      <span className="text-gray-600">
        {campagne.template?.name || "No template"}
      </span>
    ),
    sortable: true,
  },
  {
    header: "STATUS",
    key: "status",
    render: (campagne: Campagne) => (
      <div className="flex items-center gap-2">
        <div className={`h-2 w-2 rounded-full 
          ${campagne.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`}
        />
        <span className="capitalize">{campagne.status}</span>
      </div>
    ),
    sortable: true,
  },
 
  {
    header: "SCHEDULED",
    key: "scheduled_at",
    render: (campagne: Campagne) => {
      let displayText = "Not scheduled";

      if (campagne.schedule_type === "cron" && campagne.cron_expression) {
        try {
          displayText = cronstrue.toString(campagne.cron_expression);
        } catch (error) {
          displayText = `Invalid cron: ${campagne.cron_expression}`;
        }
      } else if (campagne.scheduled_at) {
        displayText = new Date(campagne.scheduled_at).toLocaleString();
      }

      return <span className="text-gray-600">{displayText}</span>;
    },
    sortable: true,
  },
  { header: "ACTIONS", key: "actions", sortable: false },
];

export const columnsHistory: Column<ActivityLog>[] = [
  {
    header: "USER NAME",
    key: "user_name",
    render: (log) => (
      <span className="font-medium text-gray-900">{log.user_name}</span>
    ),
    sortable: true,
  },
  {
    header: "USER EMAIL",
    key: "user_email",
    render: (log) => <span className="text-gray-600">{log.user_email}</span>,
    sortable: true,
  },
  {
    header: "ROLE",
    key: "role_name",
    render: (log) => <span className="text-gray-600">{log.role_name}</span>,
    sortable: true,
  },
  {
    header: "ACTION",
    key: "action",
    render: (log) => {
      let badgeColor = "bg-blue-100 text-blue-800";
      if (log.action === "Deleted") badgeColor = "bg-red-100 text-red-800";
      if (log.action === "Updated")
        badgeColor = "bg-yellow-100 text-yellow-800";

      return (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badgeColor}`}
        >
          {log.action}
        </span>
      );
    },
    sortable: true,
  },
  {
    header: "Modified ",
    key: "entity_type",
    render: (log) => <span className="text-gray-600">{log.entity_type}</span>,
    sortable: true,
  },
  {
    header: "CHANGES",
    key: "changes",
    render: (log) => {
      if (["Login_successful", "Logout"].includes(log.action)) {
        return (
          <div className="space-y-1">
            <div className="text-sm">
              {log.action === "Login_successful" ? (
                <p className="font-medium text-green-600">
                  {log.user_name} logged in successfully
                </p>
              ) : (
                <p className="font-medium text-green-600">
                  {log.user_name} logged out successfully
                </p>
              )}
            </div>
            {/* <div className="text-sm">
              <span className="font-medium">IP:</span> {log.changes.ip_address}
            </div>
            <div className="text-sm">
              <span className="font-medium">Agent:</span> {log.changes.user_agent}
            </div> */}
          </div>
        );
      }
      if (log.action === "Login_failed") {
        return (
          <div className="space-y-1">
            <div className="text-sm">
              {log.user_name} tried to log in but failed due to the following
              reason:
              <span className="font-medium text-red-600">
                {log.changes.reason}
              </span>
            </div>
            {/* <div className="text-sm">
              <span className="font-medium">IP:</span> {log.changes.ip_address}
            </div>
            <div className="text-sm">
              <span className="font-medium">Agent:</span> {log.changes.user_agent}
            </div> */}
          </div>
        );
      }
      if (log.action === "Password_reset_requested") {
        return (
          <div className="space-y-1">
            <div className="text-sm">
              <p className="font-medium text-blue-600">
                {log.user_name} requested a password reset
              </p>
            </div>
            <div className="text-sm">
              <span className="font-medium">Reset email: </span>
              {log.user_email}
            </div>
            {/* <div className="text-sm">
              <span className="font-medium">Agent:</span> {log.changes.user_agent}
            </div>
            <div className="text-sm">
              
            </div> */}
          </div>
        );
      }
      if (log.action === "Password_reset_successful")
        return (
          <p className="font-medium ">password reset link has been sent</p>
        );

      if (log.action === "Password_reset_attempted") {
        return (
          <div className="space-y-1">
            <div className="text-sm">
              <span>{log.user_email} 's </span>
              <span className="font-medium ">
                password has been successfully reset
              </span>
            </div>
          </div>
        );
      }
      if (log.action === "Password_reset_failed") {
        return (
          <div className="space-y-1">
            <div className="text-sm">
              <span>{log.user_name}</span>
              <span className="font-medium text-">
                {" "}
                password reset attempt failed{" "}
              </span>
            </div>
            <div className="text-sm">
              <span className="font-medium">Reason:</span> {log.changes.reason}
            </div>
          </div>
        );
      }

      if (log.action === "Updated") {
        return (
          <div className="space-y-1">
            {log.changes.modified_fields?.map((field) => {
              if (field === "password") {
                return (
                  <div key={field} className="text-sm">
                    <span className="font-medium">Password:</span>
                    <span className="text-green-600 ml-2">
                      password changed
                    </span>
                  </div>
                );
              }
              if (field === "role_id") {
                return (
                  <div key={field} className="text-sm">
                    <span className="font-medium">Role:</span>{" "}
                    <span className="line-through text-red-600">
                      {log.changes.old?.role_name || log.changes.old?.[field]}
                    </span>{" "}
                    →{" "}
                    <span className="text-green-600">
                      {log.changes.new?.role_name || log.changes.new?.[field]}
                    </span>
                  </div>
                );
              }

              return (
                <div key={field} className="text-sm">
                  <span className="font-medium">{field}:</span>{" "}
                  <span className="line-through text-red-600">
                    {log.changes.old?.[field]}
                  </span>{" "}
                  →{" "}
                  <span className="text-green-600">
                    {log.changes.new?.[field]}
                  </span>
                </div>
              );
            })}
          </div>
        );
      }
      if (log.action === "Created") {
        return (
          <div className="text-sm">
            Added a new {log.entity_type.toLowerCase()}:{" "}
            <span className="font-medium">{log.changes.new?.name}</span>
          </div>
        );
      }

      if (log.action === "Deleted") {
        return (
          <div className="text-sm">
            Removed {log.entity_type.toLowerCase()}:{" "}
            <span className="font-medium">{log.changes.old?.name}</span>
          </div>
        );
      }

      return null;
    },
  },
  {
    header: "DATE/TIME",
    key: "performed_at",
    render: (log) => (
      <div className="text-sm text-gray-600">
        {new Date(log.performed_at).toLocaleDateString()}{" "}
        {new Date(log.performed_at).toLocaleTimeString()}
      </div>
    ),
    sortable: true,
  },
  {
    header: "ACTIONS",
    key: "actions",
    render: (log: ActivityLog) => (
      <button className="flex flex-col items-center text-blue-500 hover:text-blue-700">
        <Link
          href={`/dashboard/History/${log.id}`}
          className="flex flex-col items-center"
        >
          <EyeIcon className="w-5 h-5 mb-1" />
          View Details
        </Link>
      </button>
    ),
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
export const columnsGroup: Column<ContactGroup>[] = [
  {
    header: "NAME",
    key: "name",
    render: (group: ContactGroup) => (
      <span className="font-medium text-gray-800">{group.name}</span>
    ),
    sortable: true,
  },
  {
    header: "DESCRIPTION",
    key: "description",
    render: (group: ContactGroup) => (
      <span className="text-gray-600 max-w-[200px] truncate">
        {group.description || "-"}
      </span>
    ),
    sortable: true,
  },
  {
    header: "CONTACTS",
    key: "contacts_count",
    render: (group: ContactGroup) => (
      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
        {group.contacts_count}
      </span>
    ),
    sortable: true,
  },
  {
    header: "CREATED BY",
    key: "creator.email",
    render: (group: ContactGroup) => (
      <div className="flex flex-col">
        <span className="text-gray-800">{group.creator?.name}</span>
        <span className="text-sm text-gray-500">{group.creator?.email}</span>
      </div>
    ),
    sortable: true,
  },
  {
    header: "DATE CREATED",
    key: "created_at",
    render: (group: ContactGroup) => (
      <div className="flex flex-col">
        <span className="text-gray-600">
          {new Date(group.created_at).toLocaleDateString()}
        </span>
        <span className="text-xs text-gray-400">
          {new Date(group.created_at).toLocaleTimeString()}
        </span>
      </div>
    ),
    sortable: true,
  },
  // {
  //   header: "ACTIONS",
  //   key: "actions",
  //   render: (group: ContactGroup) => (
  //     <div className="flex items-center gap-2">
  //       <Link
  //         href={`/dashboard/groups/${group.id}`}
  //         className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
  //       >
  //         <EyeIcon className="w-5 h-5 mr-1" />
  //         <span className="text-sm">View</span>
  //       </Link>
  //       <button className="text-gray-400 hover:text-gray-600 transition-colors">
  //         <PencilIcon className="w-5 h-5" />
  //       </button>
  //       <button className="text-red-400 hover:text-red-600 transition-colors">
  //         <TrashIcon className="w-5 h-5" />
  //       </button>
  //     </div>
  //   ),
  //   sortable: false,
  // }
  { header: "ACTIONS", key: "actions", sortable: false },
];

export const ColumnsType: Column<CampagneType>[] = [
  {
    header: "NAME",
    key: "name",
    render: (type: CampagneType) => (
      <span className="font-medium text-gray-800">{type.name}</span>
    ),
    sortable: true,
  },
  {
    header: "DESCRIPTION",
    key: "description",
    render: (type: CampagneType) => (
      <span className="text-gray-600 max-w-[200px] truncate">
        {type.description || "-"}
      </span>
    ),
    sortable: true,
  },
  {
    header: "DATE",
    key: "created_at",
    render: (type: CampagneType) => (
      <div className="flex flex-col">
        <span className="text-gray-600">
          {new Date(type.created_at || "").toLocaleDateString()}
        </span>
        <span className="text-xs text-gray-400">
          {new Date(type.created_at || "").toLocaleTimeString()}
        </span>
      </div>
    ),
    sortable: true,
  },
  { header: "ACTIONS", key: "actions", sortable: false },
];

export const ColumnsInstantSMS : Column<InstantSMS>[] = [

  {
    header: "Message",
    key: "message",
    render: (sms: InstantSMS) => (
      <span className="text-gray-800">
        {sms.message.length > 50 ? sms.message.slice(0, 50) + "..." : sms.message}
      </span>
    ),
    sortable: true,
  },
  {
    header: "Status",
    key: "status",
    render: (sms: InstantSMS) => {
      const baseClasses = "px-2 py-1 rounded-full text-sm font-medium";
      let statusClass = "";
      switch (sms.status) {
        case "pending":
          statusClass = "bg-yellow-100 text-yellow-800";
          break;
        case "processing":
          statusClass = "bg-blue-100 text-blue-800";
          break;
        case "completed":
          statusClass = "bg-green-100 text-green-800";
          break;
        case "failed":
          statusClass = "bg-red-100 text-red-800";
          break;
        default:
          statusClass = "bg-gray-100 text-gray-800";
      }
      return <span className={`${baseClasses} ${statusClass}`}>{sms.status}</span>;
    },
    sortable: true,
  }
,  
  {
    header: "Total",
    key: "total_recipients",
    render: (sms: InstantSMS) => (
      <span>{sms.total_recipients}</span>
    ),
    sortable: true,
  },
  {
    header: "Completed",
    key: "completed_recipients",
    render: (sms: InstantSMS) => (
      <span>{sms.completed_recipients}</span>
    ),
    sortable: true,
  },
  {
    header: "Failed",
    key: "failed_recipients",
    render: (sms: InstantSMS) => (
      <span>{sms.failed_recipients}</span>
    ),
    sortable: true,
  },
  {
    header: "Sent At",
    key: "sent_at",
    render: (sms: InstantSMS) => (
      <span>
        {sms.sent_at ? new Date(sms.sent_at).toLocaleString() : "Not sent"}
      </span>
    ),
    sortable: true,
  },
  {
    header: "Created By",
    key: "created_by",
    render: (sms: InstantSMS) => (
      <span className="text-gray-700">{sms.created_by}</span>
    ),
    sortable: true,
  },
  
];
