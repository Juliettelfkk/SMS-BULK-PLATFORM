<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

class UserFactory extends Factory
{
    /**
     * Track if admin role is already created
     */
    protected static $adminCreated = false;
    
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition()
    {
        return [
            'name' => $this->generateAlgerianName(),
            'email' => $this->faker->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => 'password', // password
            'remember_token' => Str::random(10),
            'created_at' => $this->faker->dateTimeBetween('-1 year', 'now'),
            'updated_at' => function (array $attributes) {
                return $this->faker->dateTimeBetween($attributes['created_at'], 'now');
            },
        ];
    }

    /**
     * Configure the model factory after creation.
     */
    public function configure()
    {
        return $this->afterCreating(function (User $user) {
            // Assign a role to the user
            if (!static::$adminCreated) {
                // First user gets admin role
                $this->assignRoleToUser($user, 'Admin');
                static::$adminCreated = true;
            } else {
                // Other users get random roles
                $roles = ['Contact Manager', 'Template Manager', 'Campaign Manager', 'Analytics Manager'];
                $role = $this->faker->randomElement($roles);
                $this->assignRoleToUser($user, $role);
            }
        });
    }

    /**
     * Indicate that the model's email address should be unverified.
     *
     * @return static
     */
    public function unverified()
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
    
    /**
     * Create an admin user.
     *
     * @return static
     */
    public function admin()
    {
        return $this->state(function (array $attributes) {
            return [
                'name' => 'Administrateur Principal',
                'email' => 'admin@example.com',
            ];
        })->afterCreating(function (User $user) {
            // Assign admin role
            $this->assignRoleToUser($user, 'Admin');
            static::$adminCreated = true;
        });
    }
    
    /**
     * Create a manager user.
     *
     * @return static
     */
    public function manager()
    {
        return $this->state(function (array $attributes) {
            return [];
        })->afterCreating(function (User $user) {
            // Assign contact manager role
            $this->assignRoleToUser($user, 'Contact Manager');
        });
    }
    
    /**
     * Create an agent user.
     *
     * @return static
     */
    public function agent()
    {
        return $this->state(function (array $attributes) {
            return [];
        })->afterCreating(function (User $user) {
            // Assign template manager role
            $this->assignRoleToUser($user, 'Template Manager');
        });
    }
    
    /**
     * Helper method to assign a role to a user by setting the role_id directly
     */
    protected function assignRoleToUser(User $user, string $roleName)
    {
        // Get role ID
        $role = Role::where('name', $roleName)->first();
        
        if ($role) {
            // Set role_id directly on user
            $user->role_id = $role->id;
            $user->save();
        }
    }
    
    /**
     * Generate an Algerian name
     */
    protected function generateAlgerianName(): string
    {
        $firstNames = [
            // Male first names
            'Mohamed', 'Ahmed', 'Ali', 'Youcef', 'Karim', 'Sofiane', 'Amine', 'Hamza', 
            'Omar', 'Mourad', 'Samir', 'Reda', 'Younes', 'Farid', 'Kamel', 'Abdelkader',
            // Female first names
            'Amina', 'Karima', 'Fatima', 'Yasmine', 'Sabrina', 'Nadia', 'Samira', 'Leila',
            'Souad', 'Asma', 'Meriem', 'Rania', 'Lamia', 'Khadija', 'Salima', 'Farida'
        ];
        
        $lastNames = [
            'Benali', 'Kadi', 'Bouzid', 'Hadj', 'Boudia', 'Cherif', 'Haddad', 'Mansouri',
            'Bencherif', 'Benaouda', 'Medjber', 'Ziani', 'Belhadj', 'Benmohamed', 'Boubekeur',
            'Messaoudi', 'Benaissa', 'Khelifi', 'Bouabdallah', 'Hamidi', 'Benmalek', 'Djebbar',
            'Mebarki', 'Khaldi', 'Hamdani', 'Amrani', 'Berrabah', 'Meziane', 'Boudjemaa'
        ];
        
        return $this->faker->randomElement($firstNames) . ' ' . $this->faker->randomElement($lastNames);
    }
}