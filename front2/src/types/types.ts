import React from 'react';
import { Template } from './templateType';

// Role Interface

export interface Role {
  data: Role;
  id: number;
  name: string;
  description: string;
  permissions: Permission[];//not string
  users_count: number;
}

export interface Contact {
  id?: number;
  full_name?: string;
  email?: string;
  phone_number?: string;
  address?: string;
  groups?: ContactGroup[];
  blacklisted?: boolean;
}

export interface ContactGroup {

  id: number;
  name: string;
  description?: string;
  contacts_count?: number;
  contacts?: Contact[];
  created_at: string;
  creator?: {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string | null;
    created_at: string;
    updated_at: string;
    role_id: number;
  };

}


export interface Blacklist {
  id: number;
  phone_number: string;
  campaign_id: number | null;
  reason: string;
  block_all_campaigns: boolean;
  created_at: string;
  updated_at: string;
  campaign?: {
    id: number;
    name: string;
  } | null;
  all_campaign_ids?: number[]; // Array of all campaign IDs for this phone
  all_campaigns?: Array<{
    id: number;
    name: string;
    description?: string;
    status?: string;
    created_at?: string;
    updated_at?: string;
  }>; // Array of all campaign objects for this phone
}
// // String array approach (limited)
// $permissions = ['read_users', 'create_posts'];

// // Eloquent relationship approach (rich object)
// $permissions = [
//     Permission {
//         id: 1,
//         name: 'read_users',
//         description: 'Can view user list',
//         // Potentially other attributes
//     },
//     Permission {
//         id: 2,
//         name: 'create_posts',
//         description: 'Can create new blog posts',
//         // Potentially other attributes
//     }
// ]
export interface Permission {
  id: number;
  name: string;
  description: string | null;
  roles?: Role[]; // Many-to-many relationship with roles
}


export interface User {
  permissions: never[];
  id: number; 
  name: string;
  email: string;
  password?: string; // Optional for security reasons
  role_id: number;
  role?: Role; // Optional relationship with role
  created_at?: string; // ISO date string
  updated_at?: string; // ISO date string
}

// Toast Type (based on usage in component)
export interface ToastOptions {
  id?: string;
  open?: boolean;
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive';
}
// Role Data Submit Data Type
export interface RoleData {
  name: string;
  description: string;
  permissions: number[];
}

// Add this to your types.ts file or update your existing TableColumn type

export interface TableColumn<T> {
  width?: any;
  header: string;
  key?: string;
  accessorKey?: string;
  sortable?: boolean;
  cell?: ({ row }: { row: { original: T } }) => React.ReactNode;
  render?: (item: T) => React.ReactNode;
}

export interface Stats {
  // Base stats
  userRole?: string;
  
  // Admin stats
  totalUsers: number;
  totalRoles: number;
  usersByRole: UserByRole[];
  
  // Contact stats
  totalContacts?: number;
  totalContactGroups?: number;
  contactsThisMonth?: number;
  
  // Template stats
  totalTemplates?: number;
  templatesThisMonth?: number;
  
  // Campaign stats
  totalCampaigns?: number;
  activeCampaigns?: number;
  campaignsThisMonth?: number;
}

export interface UserByRole {
  role: string;
  roleId: number;
  count: number;
}



export interface AnalyticsStats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalContacts: number;
  totalSentMessages: number;
  deliveryRate: number;
  campaignsByStatus: {
    [key: string]: number;
  };
}

export interface CampaignPerformance {
  id: number;
  name: string;
  total_recipients: number;
  sent_count: number;
  failed_count: number;
  success_rate: number;
}

export interface TimeDelivery {
  [hour: string]: number;
}

export interface DayDelivery {
  [day: string]: number;
}

export interface MonthlyActivity {
  label: string;
  campaigns: number;
  messages: number;
  contacts: number;
}

export interface CampaignReport {
  id: number;
  name: string;
  status: string;
  created_at: string;
  scheduled_at: string;
  total_recipients: number;
  sent_count: number;
  failed_count: number;
  success_rate: number;
}

export interface ContactReport {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
  created_at: string;
  campaign_count: number;
}

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  status?: string;
  group_id?: string;
}