<?php

namespace Database\Factories;

use App\Models\Type;
use Illuminate\Database\Eloquent\Factories\Factory;

class TypeFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Type::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        $types = [
            'Promotionnel' => 'Messages promotionnels pour informer les clients des offres spéciales',
            'Transactionnel' => 'Messages de confirmation liés aux transactions commerciales',
            'Notifications' => 'Messages d\'information générale pour les clients',
            'Alertes' => 'Messages urgents ou notifications importantes',
            'Rappels' => 'Messages de rappel pour rendez-vous ou échéances',
            'Newsletters' => 'Envois réguliers d\'informations ou actualités',
            'Événements' => 'Invitations et informations liées aux événements',
            'Sondages' => 'Messages pour recueillir l\'avis des clients',
            'Vérification' => 'Messages contenant des codes de vérification',
            'Marketing' => 'Campagnes de marketing générales',
            'Service client' => 'Communications de service après-vente',
            'Mises à jour' => 'Informations liées aux comptes clients'
        ];
        
        $typeName = $this->faker->unique()->randomElement(array_keys($types));
        
        return [
            'name' => $typeName,
            'description' => $types[$typeName],
            'created_at' => $this->faker->dateTimeBetween('-6 months', 'now'),
            'updated_at' => function (array $attributes) {
                return $this->faker->dateTimeBetween($attributes['created_at'], 'now');
            },
        ];
    }
}