<?php

namespace Database\Factories;

use App\Models\ContactGroup;
use App\Models\User;
use App\Models\Contact;
use Illuminate\Database\Eloquent\Factories\Factory;

class ContactGroupFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = ContactGroup::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        $groupTypes = [
            'Clients VIP',
            'Clients réguliers',
            'Nouveaux abonnés',
            'Marketing opt-in',
            'Newsletter',
            'Lancement produit',
            'Participants événement',
            'Programme fidélité',
            'Contacts professionnels',
            'Partenaires commerciaux',
            'Offres spéciales'
        ];
        
        // Add optional regional specificity for Algeria
        $regionSuffix = $this->faker->optional(0.4)->randomElement([
            'Alger', 
            'Oran', 
            'Constantine', 
            'Annaba',
            'Blida', 
            'Centre', 
            'Ouest',
            'Est',
            'Sud',
            'International'
        ]);
        
        $name = $this->faker->randomElement($groupTypes) . 
                ($regionSuffix ? ' - ' . $regionSuffix : '');
        
        return [
            'name' => $name,
            'description' => $this->generateGroupDescription(),
            'created_by' => User::inRandomOrder()->first()->id ?? 1,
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
        return $this->afterCreating(function (ContactGroup $group) {
            $this->attachRandomContacts($group);
        });
    }

    /**
     * Attach random contacts to the group
     */
    protected function attachRandomContacts(ContactGroup $group)
    {
        // Get existing contacts
        $contacts = Contact::inRandomOrder()
            ->limit($this->faker->numberBetween(5, 50))
            ->get();
        
        // Attach these contacts to the group
        $group->contacts()->attach($contacts);
    }
    
    /**
     * Generate Algerian-relevant group descriptions
     */
    protected function generateGroupDescription()
    {
        $descriptions = [
            'Clients ayant effectué plus de 3 achats dans le dernier trimestre',
            'Contacts recueillis lors du salon à Alger',
            'Abonnés à la newsletter mensuelle',
            'Clients qui ont opté pour les communications marketing',
            'Participants à l\'événement du lancement de produit',
            'Contacts professionnels du secteur industriel',
            'Clients de la région ouest du pays',
            'Partenaires commerciaux actifs',
            'Clients ayant bénéficié de notre programme de fidélité',
            'Prospects qualifiés pour la nouvelle campagne'
        ];
        
        return $this->faker->randomElement($descriptions);
    }
}