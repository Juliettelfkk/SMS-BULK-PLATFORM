<?php

namespace Database\Factories;

use App\Models\ActivityLog;
use App\Models\User;
use App\Models\Campagne;
use App\Enums\TemplateLanguage; // Make sure to import the Enum
use App\Models\Contact;
use App\Models\Template;
use Illuminate\Database\Eloquent\Factories\Factory;

class ActivityLogFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = ActivityLog::class;

    public function definition()
    {
        $variables = $this->faker->randomElements(['full_name', 'phone_number', 'email', 'address', 'company', 'date', 'time'], $this->faker->numberBetween(0, 4));
        
        $templateContent = $this->generateTemplateContent($variables);
        
        return [
            'name' => $this->faker->words(3, true) . ' Template',
            'content' => $templateContent,
            'type' => $this->faker->randomElement(['sms', 'email', 'notification']),
            'variables' => $variables,
            'user_id' => User::inRandomOrder()->first()->id ?? 1,
            'character_count' => strlen($templateContent),
            'language' => $this->faker->randomElement(array_column(TemplateLanguage::cases(), 'value')), // Add this line
            'created_at' => $this->faker->dateTimeBetween('-6 months', 'now'),
            'updated_at' => function (array $attributes) {
                return $this->faker->dateTimeBetween($attributes['created_at'], 'now');
            },
        ];
    }

    /**
     * Get random action based on entity type
     */
    protected function getActionForEntityType($entityType)
    {
        switch ($entityType) {
            case Campagne::class:
                return $this->faker->randomElement([
                    'campaign.created',
                    'campaign.updated',
                    'campaign.deleted',
                    'campaign.sent',
                    'campaign.scheduled',
                    'campaign.contacts.added',
                    'campaign.group.added'
                ]);
            
            case Contact::class:
                return $this->faker->randomElement([
                    'contact.created',
                    'contact.updated',
                    'contact.deleted',
                    'contact.imported',
                    'contact.group.added',
                    'contact.group.removed'
                ]);
            
            case Template::class:
                return $this->faker->randomElement([
                    'template.created',
                    'template.updated',
                    'template.deleted',
                    'template.used'
                ]);
            
            case User::class:
                return $this->faker->randomElement([
                    'user.login',
                    'user.logout',
                    'user.created',
                    'user.updated',
                    'user.deleted',
                    'user.role.changed',
                    'user.password.reset'
                ]);
            
            default:
                return 'entity.viewed';
        }
    }

    /**
     * Generate action details based on action and entity type
     */
    protected function generateActionDetails($action, $entityType)
    {
        $details = [];
        
        switch ($action) {
            case 'campaign.created':
            case 'campaign.updated':
                $details = [
                    'name' => $this->faker->catchPhrase(),
                    'recipients' => $this->faker->numberBetween(10, 500),
                ];
                break;
            
            case 'campaign.sent':
                $details = [
                    'recipients' => $this->faker->numberBetween(10, 500),
                    'sent' => $this->faker->numberBetween(5, 495),
                    'failed' => $this->faker->numberBetween(0, 5),
                ];
                break;
            
            case 'contact.imported':
                $details = [
                    'file' => 'contacts_' . $this->faker->word() . '.csv',
                    'total' => $this->faker->numberBetween(10, 500),
                    'imported' => $this->faker->numberBetween(5, 495),
                    'failed' => $this->faker->numberBetween(0, 5),
                ];
                break;
            
            case 'user.login':
            case 'user.logout':
                $details = [
                    'ip_address' => $this->faker->ipv4(),
                    'device' => $this->faker->randomElement(['desktop', 'mobile', 'tablet']),
                    'browser' => $this->faker->randomElement(['Chrome', 'Firefox', 'Safari', 'Edge']),
                ];
                break;
        }
        
        return $details;
    }
}