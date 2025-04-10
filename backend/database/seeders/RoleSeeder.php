<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\Permission;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Définir les 5 rôles requis avec leurs permissions
        $roles = [
            [
                'name' => 'Admin',
                'description' => 'Administrateur avec un accès complet au système',
                'permissions' => Permission::all()->pluck('name')->toArray() // Toutes les permissions
            ],
            [
                'name' => 'Contact Manager',
                'description' => 'Gère les contacts et les groupes de contacts',
                'permissions' => [
                    // Gestion des contacts
                    'view_contacts', 'create_contacts', 'edit_contacts', 'delete_contacts',
                    'import_contacts', 'export_contacts', 'manage_contacts', 
                    'manage_contact_groups', 'manage_blacklists',
                    // Accès au tableau de bord
                    'view_dashboard',
                ]
            ],
            [
                'name' => 'Template Manager',
                'description' => 'Gère les modèles de messages',
                'permissions' => [
                    // Gestion des modèles
                    'view_templates', 'create_templates', 'edit_templates', 
                    'delete_templates', 'manage_templates',
                    // Accès au tableau de bord
                    'view_dashboard',
                ]
            ],
            [
                'name' => 'Campaign Manager',
                'description' => 'Gère les campagnes SMS',
                'permissions' => [
                    // Gestion des campagnes
                    'view_campaigns', 'create_campaigns', 'edit_campaigns', 
                    'delete_campaigns', 'send_campaigns', 'manage_campaigns', 'manage_types',
                    // Voir les contacts (lecture seule)
                    'view_contacts',
                    // Voir les modèles (lecture seule)
                    'view_templates',
                    // SMS instantanés
                    'send_instant_sms', 'view_instant_sms',
                    // Accès au tableau de bord
                    'view_dashboard',
                ]
            ],
            [
                'name' => 'Analytics Manager',
                'description' => 'Gère l\'analytique et les rapports',
                'permissions' => [
                    // Analytique
                    'view_dashboard', 'view_analytics', 'export_reports', 'manage_analytics',
                    // Accès en lecture seule aux données pertinentes
                    'view_campaigns', 'view_contacts'
                ]
            ]
        ];

        // Créer les rôles et assigner les permissions
        foreach ($roles as $roleData) {
            $role = Role::firstOrCreate(
                ['name' => $roleData['name']],
                ['description' => $roleData['description']]
            );

            // Obtenir les ID des permissions
            $permissionIds = Permission::whereIn('name', $roleData['permissions'])->pluck('id')->toArray();
            
            // Synchroniser les permissions avec le rôle
            $role->permissions()->sync($permissionIds);
        }
    }
}
