<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Define all permissions grouped by feature
        $permissionGroups = [
            'users' => [
                ['name' => 'view_users', 'description' => 'Can view users'],
                ['name' => 'create_users', 'description' => 'Can create users'],
                ['name' => 'edit_users', 'description' => 'Can edit users'],
                ['name' => 'delete_users', 'description' => 'Can delete users'],
                ['name' => 'manage_users', 'description' => 'Can fully manage users'],
            ],
            'roles' => [
                ['name' => 'view_roles', 'description' => 'Can view roles'],
                ['name' => 'create_roles', 'description' => 'Can create roles'],
                ['name' => 'edit_roles', 'description' => 'Can edit roles'],
                ['name' => 'delete_roles', 'description' => 'Can delete roles'],
                ['name' => 'manage_roles', 'description' => 'Can fully manage roles'],
            ],
            'contacts' => [
                ['name' => 'view_contacts', 'description' => 'Can view contacts'],
                ['name' => 'create_contacts', 'description' => 'Can create contacts'],
                ['name' => 'edit_contacts', 'description' => 'Can edit contacts'],
                ['name' => 'delete_contacts', 'description' => 'Can delete contacts'],
                ['name' => 'import_contacts', 'description' => 'Can import contacts'],
                ['name' => 'export_contacts', 'description' => 'Can export contacts'],
                ['name' => 'manage_contacts', 'description' => 'Can fully manage contacts'],
                ['name' => 'manage_contact_groups', 'description' => 'Can manage contact groups'],
                ['name' => 'manage_blacklists', 'description' => 'Can manage blacklists'],
            ],
            'campaigns' => [
                ['name' => 'view_campaigns', 'description' => 'Can view campaigns'],
                ['name' => 'create_campaigns', 'description' => 'Can create campaigns'],
                ['name' => 'edit_campaigns', 'description' => 'Can edit campaigns'],
                ['name' => 'delete_campaigns', 'description' => 'Can delete campaigns'],
                ['name' => 'send_campaigns', 'description' => 'Can send campaigns'],
                ['name' => 'manage_campaigns', 'description' => 'Can fully manage campaigns'],
                ['name' => 'manage_types', 'description' => 'Can manage campaign types'],
            ],
            'templates' => [
                ['name' => 'view_templates', 'description' => 'Can view templates'],
                ['name' => 'create_templates', 'description' => 'Can create templates'],
                ['name' => 'edit_templates', 'description' => 'Can edit templates'],
                ['name' => 'delete_templates', 'description' => 'Can delete templates'],
                ['name' => 'manage_templates', 'description' => 'Can fully manage templates'],
            ],
            'instant_sms' => [
                ['name' => 'send_instant_sms', 'description' => 'Can send instant SMS'],
                ['name' => 'view_instant_sms', 'description' => 'Can view instant SMS history'],
            ],
            'analytics' => [
                ['name' => 'view_dashboard', 'description' => 'Can view dashboard'],
                ['name' => 'view_analytics', 'description' => 'Can view analytics'],
                ['name' => 'export_reports', 'description' => 'Can export reports'],
                ['name' => 'manage_analytics', 'description' => 'Can fully manage analytics'],
            ],
            'settings' => [
                ['name' => 'view_settings', 'description' => 'Can view settings'],
                ['name' => 'manage_settings', 'description' => 'Can manage settings'],
            ],
            'history' => [
                ['name' => 'view_history', 'description' => 'Can view history/activity logs'],
            ],
        ];

        // Create all permissions
        foreach ($permissionGroups as $group => $permissions) {
            foreach ($permissions as $permission) {
                Permission::firstOrCreate(
                    ['name' => $permission['name']],
                    ['description' => $permission['description']]
                );
            }
        }
    }
}