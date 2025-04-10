<?php

namespace Database\Factories;

use App\Models\InstantSMS;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class InstantSMSFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = InstantSMS::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        $total_recipients = $this->faker->numberBetween(1, 100);
        $status = $this->faker->randomElement(['processing', 'completed', 'failed', 'partial']);
        
        // Calculate completed and failed counts based on status
        $completed_recipients = 0;
        $failed_recipients = 0;
        
        if ($status === 'failed') {
            $failed_recipients = $total_recipients;
        } elseif ($status === 'completed') {
            $completed_recipients = $total_recipients;
        } elseif ($status === 'partial') {
            $completed_recipients = $this->faker->numberBetween(1, $total_recipients - 1);
            $failed_recipients = $total_recipients - $completed_recipients;
        }
        
        $created_at = $this->faker->dateTimeBetween('-3 months', 'now');
        
        return [
            'message' => $this->generateSmsContent(),
            'user_id' => function () {
                return User::factory()->create()->id;
            },
            'status' => $status,
            'sent_at' => $this->faker->dateTimeBetween($created_at, 'now'),
            'total_recipients' => $total_recipients,
            'completed_recipients' => $completed_recipients,
            'failed_recipients' => $failed_recipients,
            'created_at' => $created_at,
            'updated_at' => $this->faker->dateTimeBetween($created_at, 'now'),
        ];
    }
    
    /**
     * Set the SMS as completed.
     *
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function completed()
    {
        return $this->state(function (array $attributes) {
            return [
                'status' => 'completed',
                'completed_recipients' => $attributes['total_recipients'],
                'failed_recipients' => 0,
            ];
        });
    }
    
    /**
     * Set the SMS as failed.
     *
     * @return \Illuminate\Database\Eloquent\Factories\Factory
     */
    public function failed()
    {
        return $this->state(function (array $attributes) {
            return [
                'status' => 'failed',
                'completed_recipients' => 0,
                'failed_recipients' => $attributes['total_recipients'],
            ];
        });
    }
    
    /**
     * Generate Algerian-relevant SMS content
     */
    protected function generateSmsContent()
    {
        $messages = [
            'Profitez de notre offre spéciale Ramadan: 20% de réduction sur tous nos produits jusqu\'au 15 du mois!',
            'Rappel: Votre rendez-vous chez notre agence est confirmé pour demain à 14h. Répondez NON pour annuler.',
            'Chers clients, notre agence d\'Alger sera exceptionnellement fermée ce vendredi. Nous serons de retour samedi.',
            'Votre colis est prêt à être récupéré dans notre boutique. Veuillez présenter ce SMS à l\'accueil.',
            'Félicitations! Vous avez été sélectionné pour participer à notre événement exclusif ce weekend à l\'hôtel Sheraton.',
            'Votre facture a été émise. Merci de procéder au règlement avant le 30 du mois.',
            'Soldes d\'été jusqu\'à -50% dans tous nos magasins! Offre valable jusqu\'à épuisement du stock.',
            'Confirmation: votre réservation pour 2 personnes est enregistrée pour le 12/07 à 20h00. À bientôt!',
            'Important: maintenance du système prévue ce jeudi de 23h à 2h du matin. Service temporairement indisponible.',
            'Bonne fête de l\'Aid! Notre équipe vous souhaite d\'excellentes célébrations.'
        ];
        
        return $this->faker->randomElement($messages);
    }
}