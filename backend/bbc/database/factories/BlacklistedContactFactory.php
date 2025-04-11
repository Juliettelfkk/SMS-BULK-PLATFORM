<?php

namespace Database\Factories;

use App\Models\Blacklist;
use App\Models\Contact;
use App\Models\Campagne;
use Illuminate\Database\Eloquent\Factories\Factory;

class BlacklistedContactFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Contact::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'full_name' => $this->generateAlgerianName(),
            'phone_number' => $this->formatPhoneNumber(),
            'email' => $this->faker->unique()->safeEmail(),
            'address' => $this->generateAlgerianAddress(),
            'created_at' => $this->faker->dateTimeBetween('-6 months', 'now'),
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
        return $this->afterCreating(function (Contact $contact) {
            // Automatically add this contact to the blacklist
            $this->addToBlacklist($contact);
        });
    }

    /**
     * Add the contact to the blacklist
     */
    protected function addToBlacklist(Contact $contact)
    {
        $blockAllCampaigns = $this->faker->boolean(70);
        
        Blacklist::create([
            'phone_number' => $contact->phone_number,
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
            // Remove the added_by field
            'created_at' => $contact->created_at,
            'updated_at' => $contact->updated_at,
        ]);
    }
    
    /**
     * Generate a formatted 07 phone number for Algeria
     */
    protected function formatPhoneNumber(): string
    {
        // Algerian 07 phone number prefix (international format 2137)
        return '2137' . $this->faker->numerify('########');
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
    
    /**
     * Generate an Algerian address
     */
    protected function generateAlgerianAddress(): string
    {
        $streets = [
            'Rue Didouche Mourad', 'Avenue Hassiba Ben Bouali', 'Boulevard Mohamed V',
            'Rue Larbi Ben M\'hidi', 'Avenue Ali Khodja', 'Rue Khelifa Boukhalfa',
            'Avenue Colonel Amirouche', 'Rue Ferhat Boussad', 'Boulevard Zirout Youcef'
        ];
        
        $cities = [
            'Alger', 'Oran', 'Constantine', 'Annaba', 'Blida', 'Batna', 'Sétif', 'Sidi Bel Abbès',
            'Biskra', 'Tizi Ouzou', 'Tlemcen', 'Béjaïa', 'Tiaret', 'Bordj Bou Arréridj', 'Mostaganem',
            'Skikda', 'Chlef', 'Djelfa', 'Ouargla', 'Médéa', 'Souk Ahras', 'Mascara', 'M\'Sila'
        ];
        
        $wilayaCodes = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', 
                      '11', '12', '13', '14', '15', '16', '17', '18', '19', '20',
                      '21', '22', '23', '24', '25', '26', '27', '28', '29', '30',
                      '31', '32', '33', '34', '35', '36', '37', '38', '39', '40',
                      '41', '42', '43', '44', '45', '46', '47', '48'];
        
        $streetNumber = $this->faker->numberBetween(1, 300);
        $street = $this->faker->randomElement($streets);
        $city = $this->faker->randomElement($cities);
        $postalCode = $this->faker->numberBetween(1000, 48000);
        $wilayaCode = $this->faker->randomElement($wilayaCodes);
        
        return "$streetNumber $street, $postalCode $city, Wilaya $wilayaCode, Algérie";
    }
}