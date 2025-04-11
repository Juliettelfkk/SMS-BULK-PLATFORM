<?php

namespace Database\Factories;

use App\Models\Blacklist;
use App\Models\Campagne;
use Illuminate\Database\Eloquent\Factories\Factory;

class BlacklistFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Blacklist::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        $blockAllCampaigns = $this->faker->boolean(70);
        
        return [
            'phone_number' => $this->formatPhoneNumber(),
            'block_all_campaigns' => $blockAllCampaigns,
            'campaign_id' => $blockAllCampaigns ? null : Campagne::inRandomOrder()->first()->id,
            'reason' => $this->faker->randomElement([
                'Demande de désabonnement',
                'Message rejeté',
                'Signalement de spam',
                'Numéro invalide',
                'Exigence de conformité',
                'Liste noire manuelle',
                'Liste de non-contact'
            ]),
            // Remove the added_by field since it doesn't exist in the table
            'created_at' => $this->faker->dateTimeBetween('-6 months', 'now'),
            'updated_at' => function (array $attributes) {
                return $this->faker->dateTimeBetween($attributes['created_at'], 'now');
            },
        ];
    }
    
    /**
     * Generate a formatted 07 phone number for Algeria
     */
    protected function formatPhoneNumber(): string
    {
        // Algerian phone number with 07 prefix
        return '2137' . $this->faker->numerify('########');
    }
}