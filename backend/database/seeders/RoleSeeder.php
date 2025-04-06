<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\Permission;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Define the 5 required roles with their permissions
        $roles = [
            [
                'name' => 'Admin',
                'description' => 'Administrator with full system access',
                'permissions' => Permission::all()->pluck('name')->toArray() // All permissions
            ],
            [
                'name' => 'Contact Manager',
                'description' => 'Manages contacts and contact groups',
                'permissions' => [
                    // Contact management
                    'view_contacts', 'create_contacts', 'edit_contacts', 'delete_contacts',
                    'import_contacts', 'export_contacts', 'manage_contacts', 
                    'manage_contact_groups', 'manage_blacklists',
                    // Dashboard access
                    'view_dashboard',
                ]
            ],
            [
                'name' => 'Template Manager',
                'description' => 'Manages message templates',
                'permissions' => [
                    // Template management
                    'view_templates', 'create_templates', 'edit_templates', 
                    'delete_templates', 'manage_templates',
                    // Dashboard access
                    'view_dashboard',
                ]
            ],
            [
                'name' => 'Campaign Manager',
                'description' => 'Manages SMS campaigns',
                'permissions' => [
                    // Campaign management
                    'view_campaigns', 'create_campaigns', 'edit_campaigns', 
                    'delete_campaigns', 'send_campaigns', 'manage_campaigns', 'manage_types',
                    // View contacts (read-only)
                    'view_contacts',
                    // View templates (read-only)
                    'view_templates',
                    // Instant SMS
                    'send_instant_sms', 'view_instant_sms',
                    // Dashboard access
                    'view_dashboard',
                ]
            ],
            [
                'name' => 'Analytics Manager',
                'description' => 'Manages analytics and reporting',
                'permissions' => [
                    // Analytics
                    'view_dashboard', 'view_analytics', 'export_reports', 'manage_analytics',
                    // Read-only access to relevant data
                    'view_campaigns', 'view_contacts'
                ]
            ]
        ];

        // Create roles and assign permissions
        foreach ($roles as $roleData) {
            $role = Role::firstOrCreate(
                ['name' => $roleData['name']],
                ['description' => $roleData['description']]
            );

            // Get permission IDs
            $permissionIds = Permission::whereIn('name', $roleData['permissions'])->pluck('id')->toArray();
            
            // Sync permissions to role
            $role->permissions()->sync($permissionIds);
        }
    }
}