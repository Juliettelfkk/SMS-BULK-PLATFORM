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

// Add this to your types.ts file
// Add this to your types.ts file
// Updated Blacklist interface
// Updated Blacklist interface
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

export interface Campagne {
  id?: number;
  name: string;
  description?: string;
  template_id?: number;
  type_id? : number ;
  type?:CampagneType;
  template?: Template;
  creator?: User;
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'failed';
  scheduled_at?: string;
  contacts?: Contact[]; 
  contact_groups?: number[];
  created_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CampagneType {
  id? : number;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
  campagnes?: Campagne[];

}
export interface User {
  id?: number; // Optional as it might be generated on creation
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
  header: string;
  key?: string;
  accessorKey?: string;
  sortable?: boolean;
  cell?: ({ row }: { row: { original: T } }) => React.ReactNode;
  render?: (item: T) => React.ReactNode;
}

export interface Stats {
  totalUsers: number;
  totalRoles: number;
  usersByRole: Array<{
    role: string;
    count: number;
  }>;
}
