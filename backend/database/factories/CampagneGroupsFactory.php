<?php

namespace Database\Factories;

use App\Models\Campagne;
use App\Models\ContactGroup;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Class for creating relationships between campaigns and contact groups
 */
class CampagneGroupsFactory extends Factory
{
    /**
     * Configure a campaign with contact groups
     *
     * @param Campagne $campaign The campaign to configure
     * @param int $groupCount Optional count of groups to add (default: random 1-3)
     * @return void
     */
    public static function addGroupsToCampaign(Campagne $campaign, int $groupCount = null)
    {
        // Use faker for random elements
        $faker = \Faker\Factory::create();
        
        // If no count specified, use random between 1 and 3
        $groupCount = $groupCount ?? $faker->numberBetween(1, 3);
        
        // Get existing contact groups - make sure we have enough
        $existingGroupsCount = ContactGroup::count();
        
        if ($existingGroupsCount < $groupCount) {
            // Create more groups if we don't have enough
            $groupsToCreate = $groupCount - $existingGroupsCount;
            ContactGroup::factory()->count($groupsToCreate)->create();
        }
        
        // Get random contact groups
        $groups = ContactGroup::inRandomOrder()->limit($groupCount)->get();
        
        // Attach groups to the campaign
        $campaign->contactGroups()->attach($groups);
    }
}