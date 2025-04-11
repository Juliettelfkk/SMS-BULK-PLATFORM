<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Template;
use App\Enums\TemplateLanguage;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class TemplateFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Template::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        // Available template types
        $templateTypes = ['static', 'dynamic'];
        $type = $this->faker->randomElement($templateTypes);
        
        // Select a random language
        $language = $this->faker->randomElement(array_column(TemplateLanguage::cases(), 'value'));
        
        // Get a user to associate the template with
        $user = User::inRandomOrder()->first() ?? User::factory()->create();
        
        // Generate template content based on type and language
        $templateContent = $this->generateTemplateContent($type, $language);
        
        // Get variables based on template type
        $variables = $type === 'dynamic' ? 
                     $this->getStandardVariables() : 
                     $this->extractVariables($templateContent);
        
        return [
            'name' => $this->generateTemplateName($language),
            'content' => $templateContent,
            'type' => $type,
            'variables' => $variables,
            'language' => $language,
            'character_count' => Str::length($templateContent),
            'user_id' => $user->id,
            'created_at' => $this->faker->dateTimeBetween('-6 months', 'now'),
            'updated_at' => function (array $attributes) {
                return $this->faker->dateTimeBetween($attributes['created_at'], 'now');
            },
        ];
    }

    /**
     * Generate template content with variables based on type and language
     *
     * @param string $type
     * @param string $language
     * @return string
     */
    protected function generateTemplateContent($type = 'static', $language = 'French'): string
    {
        if ($type === 'dynamic') {
            // Only use standard variables for dynamic templates
            switch ($language) {
                case 'French':
                    $templates = [
                        'Bonjour {full_name}, merci pour votre intérêt. Nous vous contacterons au {phone_number}.',
                        'Cher(e) {full_name}, votre email {email} a bien été enregistré dans notre système.',
                        'Merci {full_name}! Votre colis sera livré à l\'adresse: {address}.',
                        'Confirmation pour {full_name}: vos coordonnées ({phone_number}, {email}) ont été mises à jour.',
                        'Bienvenue {full_name}! Un message de confirmation a été envoyé à {email}.'
                    ];
                    break;
                case 'English':
                    $templates = [
                        'Hello {full_name}, thank you for your interest. We will contact you at {phone_number}.',
                        'Dear {full_name}, your email {email} has been registered in our system.',
                        'Thank you {full_name}! Your package will be delivered to: {address}.',
                        'Confirmation for {full_name}: your contact details ({phone_number}, {email}) have been updated.',
                        'Welcome {full_name}! A confirmation message has been sent to {email}.'
                    ];
                    break;
                case 'Arabic':
                    $templates = [
                        'مرحبا {full_name}، شكرا لاهتمامك. سنتصل بك على {phone_number}.',
                        'عزيزي {full_name}، تم تسجيل بريدك الإلكتروني {email} في نظامنا.',
                        'شكرا {full_name}! سيتم تسليم طردك إلى العنوان: {address}.',
                        'تأكيد لـ {full_name}: تم تحديث بيانات الاتصال الخاصة بك ({phone_number}، {email}).',
                        'مرحبًا {full_name}! تم إرسال رسالة تأكيد إلى {email}.'
                    ];
                    break;
                case 'Amazigh':
                    $templates = [
                        'Azul {full_name}, tanemmirt ɣef usnubget-inek. Ad k/kem nesiwel ɣer {phone_number}.',
                        'Amdakel/Tamdakelt {full_name}, imayl-inek/inem {email} yettwasekles.',
                        'Tanemmirt {full_name}! Taselkit-inek/inem ad tettwawi ɣer: {address}.',
                        'Asentem i {full_name}: Isalan n temsiwelt-inek/inem ({phone_number}, {email}) ttwaleqqmen.',
                        'Ansuf {full_name}! Tuzna-n usentem tettwawfad ɣer {email}.'
                    ];
                    break;
                default:
                    $templates = [
                        'Bonjour {full_name}, merci pour votre intérêt. Nous vous contacterons au {phone_number}.',
                        'Cher(e) {full_name}, votre email {email} a bien été enregistré dans notre système.',
                        'Merci {full_name}! Votre colis sera livré à l\'adresse: {address}.',
                        'Confirmation pour {full_name}: vos coordonnées ({phone_number}, {email}) ont été mises à jour.',
                        'Bienvenue {full_name}! Un message de confirmation a été envoyé à {email}.'
                    ];
            }
        } else {
            // Static templates without variables
            switch ($language) {
                case 'French':
                    $templates = [
                        'Merci pour votre intérêt à nos services. Nous vous contacterons prochainement.',
                        'Votre rendez-vous est confirmé pour demain à 15h.',
                        'Bienvenue à notre newsletter! Vous pouvez modifier vos préférences à tout moment.',
                        'Votre commande a été expédiée et sera livrée dans 2-3 jours ouvrables.',
                        'Merci pour votre achat!'
                    ];
                    break;
                case 'English':
                    $templates = [
                        'Thank you for your interest in our services. We will contact you shortly.',
                        'Your appointment is confirmed for tomorrow at 3pm.',
                        'Welcome to our newsletter! You can update your preferences at any time.',
                        'Your order has been shipped and will arrive within 2-3 business days.',
                        'Thank you for your purchase!'
                    ];
                    break;
                case 'Arabic':
                    $templates = [
                        'شكرا لاهتمامك بخدماتنا. سنتواصل معك قريبا.',
                        'تم تأكيد موعدك ليوم غد الساعة 3 مساءً.',
                        'مرحبًا بك في نشرتنا الإخبارية! يمكنك تحديث تفضيلاتك في أي وقت.',
                        'تم شحن طلبك وسيصل في غضون 2-3 أيام عمل.',
                        'شكرا لشرائك!'
                    ];
                    break;
                case 'Amazigh':
                    $templates = [
                        'Tanemmirt ɣef usnubget-inek ɣer tseqqamutin-nneɣ. Ad k/kem nesiwel deɣya.',
                        'Analkam-inek/inem yettwaselken i uzekka ɣef tis 3 n tmeddit.',
                        'Ansuf ɣer tebratt-nneɣ! Tzemreḍ ad tbeddleḍ ismenyifen-inek/inem melmi yebɣa wul-ik/im.',
                        'Taladna-inek/inem teffeɣ, ad taweḍ di 2-3 wussan.',
                        'Tanemmirt ɣef tiɣin-inek/inem!'
                    ];
                    break;
                default:
                    $templates = [
                        'Merci pour votre intérêt à nos services. Nous vous contacterons prochainement.',
                        'Votre rendez-vous est confirmé pour demain à 15h.',
                        'Bienvenue à notre newsletter! Vous pouvez modifier vos préférences à tout moment.',
                        'Votre commande a été expédiée et sera livrée dans 2-3 jours ouvrables.',
                        'Merci pour votre achat!'
                    ];
            }
        }

        return $this->faker->randomElement($templates);
    }

    /**
     * Extract unique variables from template content
     *
     * @param string $template
     * @return array
     */
    protected function extractVariables(string $template): array
    {
        preg_match_all('/\{(\w+)\}/', $template, $matches);
        return array_unique($matches[1] ?? []);
    }
    
    /**
     * Get the standard variables
     *
     * @return array
     */
    protected function getStandardVariables(): array
    {
        return [
            'full_name',
            'email',
            'phone_number',
            'address'
        ];
    }
    
    /**
     * Generate a template name based on language
     */
    protected function generateTemplateName(string $language): string
    {
        $prefixes = [
            'French' => ['Modèle', 'Template', 'Gabarit', 'Format'],
            'English' => ['Template', 'Format', 'Layout'],
            'Arabic' => ['قالب', 'نموذج', 'تنسيق'],
            'Amazigh' => ['Taneɣruft', 'Amedya', 'Talɣa']
        ];
        
        $purposes = [
            'French' => ['Bienvenue', 'Confirmation', 'Rappel', 'Notification', 'Promotion'],
            'English' => ['Welcome', 'Confirmation', 'Reminder', 'Notification', 'Promotion'],
            'Arabic' => ['ترحيب', 'تأكيد', 'تذكير', 'إشعار', 'عرض'],
            'Amazigh' => ['Ansuf', 'Asentem', 'Asmekti', 'Alɣu', 'Asumer']
        ];
        
        // Default to French if language not found
        $langKey = array_key_exists($language, $prefixes) ? $language : 'French';
        
        $prefix = $this->faker->randomElement($prefixes[$langKey]);
        $purpose = $this->faker->randomElement($purposes[$langKey]);
        
        return "$prefix $purpose";
    }
}