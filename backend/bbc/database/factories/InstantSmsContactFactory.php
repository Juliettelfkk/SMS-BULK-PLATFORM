<?php

namespace Database\Factories;

use App\Models\InstantSmsContact;
use App\Models\InstantSMS;
use App\Models\Contact;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class InstantSmsContactFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = InstantSmsContact::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        $statuses = ['pending', 'delivered', 'failed'];
        $status = $this->faker->randomElement($statuses);
        $error = null;
        $messageId = null;
        
        if ($status === 'delivered') {
            $messageId = 'msg_' . Str::random(16);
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
        
        $created_at = $this->faker->dateTimeBetween('-3 months', 'now');
        
        return [
            'instant_sms_id' => function () {
                return InstantSMS::factory()->create()->id;
            },
            'contact_id' => function () {
                return Contact::factory()->create()->id;
            },
            'campaign_id' => function () {
                return $this->faker->boolean(30) ? 
                    $this->faker->numberBetween(1, 5) : null; // Simplified to avoid dependency on Campaign model
            },
            'message_id' => $messageId,
            'status' => $status,
            'error_message' => $error,
            'created_at' => $created_at,
            'updated_at' => $this->faker->dateTimeBetween($created_at, 'now'),
        ];
    }

    /**
     * Configure the model factory for delivered SMS.
     *
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function delivered()
    {
        return $this->state(function (array $attributes) {
            return [
                'status' => 'delivered',
                'message_id' => 'msg_' . Str::random(16),
                'error_message' => null,
            ];
        });
    }

    /**
     * Configure the model factory for failed SMS.
     *
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function failed()
    {
        return $this->state(function (array $attributes) {
            $error = $this->faker->randomElement([
                'Numéro de téléphone invalide',
                'Erreur réseau',
                'Limite de débit dépassée',
                'Contenu du message rejeté',
                'Service indisponible',
                'Crédits insuffisants'
            ]);
            
            return [
                'status' => 'failed',
                'message_id' => null,
                'error_message' => $error,
            ];
        });
    }
    
    /**
     * Configure the model factory for pending SMS.
     *
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function pending()
    {
        return $this->state(function (array $attributes) {
            return [
                'status' => 'pending',
                'message_id' => null,
                'error_message' => null,
            ];
        });
    }
    
    /**
     * Define an SMS contact with a specific instant SMS.
     *
     * @param int $instantSmsId
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function forInstantSms($instantSmsId)
    {
        return $this->state(function (array $attributes) use ($instantSmsId) {
            return [
                'instant_sms_id' => $instantSmsId,
            ];
        });
    }
}