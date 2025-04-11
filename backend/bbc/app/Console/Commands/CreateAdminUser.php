<?php

namespace App\Console\Commands;

use App\Models\Role;
use App\Models\User;
use Illuminate\Console\Command;

class CreateAdminUser extends Command
{
    protected $signature = 'admin:create {email} {name} {password?}';
    protected $description = 'Create a new admin user';

    public function handle()
    {
        $email = $this->argument('email');
        $name = $this->argument('name');
        $password = $this->argument('password');

        // Check if admin role exists
        $adminRole = Role::where('name', 'Admin')->first();
        if (!$adminRole) {
            $this->error('Admin role does not exist. Please run migrations and seeders first.');
            return 1;
        }

        // Create admin user
        try {
            $user = User::create([
                'email' => $email,
                'name' => $name,
                'password' => $password,
                'role_id' => $adminRole->id
            ]);

            $this->info('Admin user created successfully!');
            $this->line("Email: {$email}");
            $this->line("Password: {$password}");
            
            return 0;
        } catch (\Exception $e) {
            $this->error('Failed to create admin user: ' . $e->getMessage());
            return 1;
        }
    }
}