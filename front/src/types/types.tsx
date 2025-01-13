import React, { JSXElementConstructor } from 'react';

// Role Interface

export interface Role {
  id: number;
  name: string;
  description: string;
  permissions: Permission[];//not string
  users_count: number;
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

export interface TableColumn<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  sortable?: boolean;
  type?: 'text' | 'number' | 'date' | 'select' | 'list';
  options?: Array<{ id: string | number; name: string }>;
}

export interface Stats {
  totalUsers: number;
  totalRoles: number;
  usersByRole: Array<{
    role: string;
    count: number;
  }>;
}