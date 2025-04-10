<?php

namespace Database\Factories;

use App\Models\Campagne;
use App\Models\Contact;
use App\Models\User;
use App\Models\Type;
use App\Models\Template;
use Illuminate\Database\Eloquent\Factories\Factory;

class CampagneFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Campagne::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        $hasTemplate = $this->faker->boolean(70);
        
        // Algerian-specific campaign names
        $campaignNames = [
            'Promotion Ramadan',
            'Offre Aid El Fitr',
            'Soldes d\'été',
            'Promotion Aid El Adha',
            'Événement Yennayer',
            'Journée nationale',
            'Rentrée scolaire',
            'Lancement nouveau produit',
            'Rappel rendez-vous',
            'Confirmation de commande',
            'Bienvenue nouveaux clients',
            'Programme de fidélité'
        ];

        return [
            'name' => $this->faker->randomElement($campaignNames),
            'content' => $hasTemplate ? null : $this->generateCampaignContent(),
            'template_id' => $hasTemplate ? Template::inRandomOrder()->first()->id ?? null : null,
            'type_id' => Type::inRandomOrder()->first()->id ?? null,
            'status' => 'inactive', // Default to inactive
            'scheduled_at' => $this->faker->dateTimeBetween('now', '+1 month'),
            'schedule_type' => 'date', // Default to date-based scheduling
            'cron_expression' => null,
            'contact_files' => [], // Empty array for contact files
            'created_by' => User::inRandomOrder()->first()->id ?? 1,
            'created_at' => $this->faker->dateTimeBetween('-3 months', 'now'),
            'updated_at' => function (array $attributes) {
                return $this->faker->dateTimeBetween($attributes['created_at'], 'now');
            },
        ];
    }
    
    /**
     * Generate Algerian-relevant campaign content
     */
    protected function generateCampaignContent()
    {
        $contents = [
            'Profitez de nos offres spéciales pendant le mois sacré de Ramadan. Valable jusqu\'au dernier jour.',
            'Découvrez notre nouvelle collection pour l\'Aid. Livraison gratuite pour toute commande supérieure à 5000 DA.',
            'Soldes exceptionnels jusqu\'à -50% dans toutes nos boutiques à Alger, Oran et Constantine.',
            'Rappel: votre rendez-vous est confirmé pour demain. Répondez NON pour annuler.',
            'Votre colis a été expédié et sera livré dans 24-48h. Suivez votre livraison avec le code suivant: {tracking_code}.',
            'Bienvenue {full_name}! Utilisez le code BIENVENUE pour bénéficier de 10% sur votre première commande.',
            'Événement exclusif ce weekend à notre showroom. Venez découvrir nos dernières nouveautés.',
            'Votre facture N°{invoice_number} est maintenant disponible. Merci pour votre confiance.'
        ];
        
        return $this->faker->randomElement($contents);
    }
    
    /**
     * Keep track of used contact-campaign combinations for this factory
     * 
     * @var array
     */
    protected static $usedCombinations = [];
    
    /**
     * Configure the model factory to be active (for sending)
     *
     * @return $this
     */
    public function active()
    {
        return $this->state(function (array $attributes) {
            return [
                'status' => 'active'
            ];
        });
    }
    
    /**
     * Configure the model factory to attach random contacts.
     *
     * @return $this
     */
    public function withContacts()
    {
        return $this->afterCreating(function (Campagne $campagne) {
            // Get a pool of available contacts with phone numbers
            $availableContacts = Contact::whereNotNull('phone_number')->get();
            
            // Determine how many contacts to add (10-20)
            $contactCount = $this->faker->numberBetween(10, 20);
            $contactIds = [];
            
            // Shuffle contacts to randomize selection
            $availableContacts = $availableContacts->shuffle();
            
            // Find unique contacts that haven't been attached to this campaign
            foreach ($availableContacts as $contact) {
                $combination = $campagne->id . '-' . $contact->id;
                
                // Skip if this combination is already used
                if (isset(static::$usedCombinations[$combination])) {
                    continue;
                }
                
                // Add to our tracking array and our contact list
                static::$usedCombinations[$combination] = true;
                $contactIds[] = $contact->id;
                
                // Stop when we have enough contacts
                if (count($contactIds) >= $contactCount) {
                    break;
                }
            }
            
            // Important: Looking at the codebase, it appears that campaignRecipients() 
            // is actually the same table as the contacts pivot table (campagne_contacts)
            // So we'll only use ONE method to create the relationship
            
            // Attach contacts to the campaign with pivot data
            if (!empty($contactIds)) {
                $pivotData = [];
                
                foreach ($contactIds as $contactId) {
                    $pivotData[$contactId] = [
                        'status' => 'pending',
                        'delivery_status' => 'pending',
                        'created_at' => now(),
                        'updated_at' => now()
                    ];
                }
                
                // Use sync without detaching to avoid duplicate key issues
                $campagne->contacts()->syncWithoutDetaching($pivotData);
            }
        });
    }
}