<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use App\Models\Permission;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Create admin role if it doesn't exist
        $adminRole = Role::firstOrCreate(
            ['name' => 'Admin'],
            ['description' => 'Super Administrator']
        );

        // Create basic permissions
        $permissions = [
            ['name' => 'manage_users', 'description' => 'Can manage users'],
            ['name' => 'manage_roles', 'description' => 'Can manage roles'],
            ['name' => 'manage_permissions', 'description' => 'Can manage permissions'],
            ['name' => 'view_dashboard', 'description' => 'Can view dashboard statistics'],
        ];

        foreach ($permissions as $permission) {
            $perm = Permission::firstOrCreate(
                ['name' => $permission['name']],
                ['description' => $permission['description']]
            );
            // Attach permission to role if not already attached
            if (!$adminRole->permissions->contains($perm->id)) {
                $adminRole->permissions()->attach($perm->id);
            }
        }

        // Create admin user if it doesn't exist
        User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin',
                'password' => 'password',
                'role_id' => $adminRole->id,
            ]
        );
    }
}
