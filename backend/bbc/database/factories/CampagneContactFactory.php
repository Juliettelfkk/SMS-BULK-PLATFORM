<?php

namespace Database\Factories;

use App\Models\CampagneContact;
use App\Models\Campagne;
use App\Models\Contact;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class CampagneContactFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = CampagneContact::class;

    /**
     * Keep track of used contact-campaign combinations
     */
    protected static $usedCombinations = [];

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        $statuses = ['pending', 'sent', 'failed'];
        $status = $this->faker->randomElement($statuses);
        
        $sentAt = null;
        $deliveryStatus = 'unknown';
        $error = null;
        $providerMessageId = null;
        
        if ($status === 'sent') {
            $sentAt = $this->faker->dateTimeBetween('-1 month', 'now');
            $deliveryStatus = $this->faker->randomElement(['delivered', 'pending', 'failed', 'unknown']);
            $providerMessageId = $this->faker->boolean(80) ? 'msg_' . Str::random(16) : null;
        } elseif ($status === 'failed') {
            $error = $this->faker->randomElement([
                'Numéro de téléphone invalide',
                'Erreur réseau',
                'Limite de débit dépassée',
                'Contenu du message rejeté',
                'Service indisponible',
                'Crédits insuffisants'
            ]);
        }
        
        // Get a unique campaign-contact combination
        list($campaignId, $contactId) = $this->getUniqueCombination();
        
        return [
            'campagne_id' => $campaignId,
            'contact_id' => $contactId,
            'status' => $status,
            'sent_at' => $sentAt,
            'scheduled_at' => $this->faker->optional(0.3)->dateTimeBetween('-1 day', '+1 week'),
            'delivery_status' => $deliveryStatus,
            'provider_message_id' => $providerMessageId,
            'error' => $error,
            'batch_id' => $this->faker->optional(0.7)->uuid(),
            'created_at' => $this->faker->dateTimeBetween('-3 months', 'now'),
            'updated_at' => function (array $attributes) {
                return $this->faker->dateTimeBetween($attributes['created_at'], 'now');
            },
        ];
    }

    /**
     * Get a unique campaign-contact combination
     * 
     * @return array [campaignId, contactId]
     */
    protected function getUniqueCombination()
    {
        $maxAttempts = 20;
        $attempts = 0;
        
        do {
            $campaignId = Campagne::inRandomOrder()->first()->id ?? 1;
            $contactId = Contact::inRandomOrder()->first()->id ?? 1;
            $combination = $campaignId . '-' . $contactId;
            $attempts++;
            
            if (!isset(static::$usedCombinations[$combination])) {
                static::$usedCombinations[$combination] = true;
                return [$campaignId, $contactId];
            }
        } while ($attempts < $maxAttempts);
        
        // If we've tried too many times, create a new campaign and contact to ensure uniqueness
        $campaign = Campagne::factory()->create();
        $contact = Contact::factory()->create();
        $combination = $campaign->id . '-' . $contact->id;
        static::$usedCombinations[$combination] = true;
        
        return [$campaign->id, $contact->id];
    }

    /**
     * Configure the model factory.
     *
     * @return $this
     */
    public function sent()
    {
        return $this->state(function (array $attributes) {
            return [
                'status' => 'sent',
                'sent_at' => $this->faker->dateTimeBetween('-1 month', 'now'),
                'delivery_status' => $this->faker->randomElement(['delivered', 'pending', 'failed', 'unknown']),
                'provider_message_id' => 'msg_' . Str::random(16),
                'error' => null,
            ];
        });
    }

    /**
     * Configure the model factory.
     *
     * @return $this
     */
    public function failed()
    {
        return $this->state(function (array $attributes) {
            return [
                'status' => 'failed',
                'sent_at' => null,
                'delivery_status' => 'failed',
                'provider_message_id' => null,
                'error' => $this->faker->randomElement([
                    'Numéro de téléphone invalide',
                    'Erreur réseau',
                    'Limite de débit dépassée',
                    'Contenu du message rejeté',
                    'Service indisponible',
                    'Crédits insuffisants'
                ]),
            ];
        });
    }

    /**
     * Configure the model factory.
     *
     * @return $this
     */
    public function pending()
    {
        return $this->state(function (array $attributes) {
            return [
                'status' => 'pending',
                'sent_at' => null,
                'delivery_status' => 'unknown',
                'provider_message_id' => null,
                'error' => null,
            ];
        });
    }
}