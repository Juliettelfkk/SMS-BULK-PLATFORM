<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Type;
use App\Models\Template;
use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\Campagne;
use App\Models\CampagneContact;
use App\Models\Blacklist;
use App\Models\InstantSMS;
use App\Models\InstantSmsContact;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        // Keep the existing seeders
        $this->call([
            PermissionSeeder::class,
            RoleSeeder::class,
        ]);
        
        // Create admin user
        $admin = User::factory()->admin()->create();
        
        // Create other users
        User::factory()->count(3)->manager()->create();
        User::factory()->count(5)->agent()->create();
        User::factory()->count(7)->create(); // Regular users with random non-admin roles
        
        // Create message types
        Type::factory()->count(10)->create();
        
        // Create templates
        Template::factory()->count(20)->create();
        
        // Create contact groups
        ContactGroup::factory()->count(8)->create();
        
        // Create regular contacts
        Contact::factory()->count(100)->create();
        
        // Create blacklisted contacts using the BlacklistedContactFactory
        $this->createBlacklistedContacts(20);
        
        // Create multiple campaigns, each with 10-20 random contacts
        // Most campaigns are inactive
        Campagne::factory()->count(4)->withContacts()->create();
        
        // Create one active campaign ready for sending
        Campagne::factory()->active()->withContacts()->create();
        
        // Create blacklists directly (in addition to those created with BlacklistedContactFactory)
        Blacklist::factory()->count(15)->create();
        
        // // Create instant SMS
        // InstantSMS::factory()->count(10)->create();
        // InstantSMS::factory()->count(5)->completed()->create();
        // InstantSMS::factory()->count(3)->failed()->create();
        
        // // Create instant SMS contacts
        // InstantSmsContact::factory()->count(30)->create();
        // InstantSmsContact::factory()->count(20)->delivered()->create();
        // InstantSmsContact::factory()->count(15)->failed()->create();
    }
    
    /**
     * Create blacklisted contacts using the BlacklistedContactFactory
     * 
     * @param int $count
     * @return void
     */
    private function createBlacklistedContacts($count)
    {
        $factory = app()->make('Database\Factories\BlacklistedContactFactory');
        if ($factory) {
            $factory->count($count)->create();
        }
    }
}