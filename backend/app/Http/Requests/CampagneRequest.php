<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CampagneRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
     */
    public function authorize()
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules()
    {
        return [
            'name' => 'required|string|max:255',
            'content' => 'nullable|string',
            'template_id' => 'nullable|exists:templates,id',
            'type_id' => 'required|exists:types,id',
            'scheduled_at' => 'nullable|date',
            'schedule_type' => 'nullable|in:date,cron',
            'cron_expression' => 'nullable|string',
            'status' => 'required|in:active,inactive',

            // Optional recipient methods
            'contacts' => 'nullable|array',
            'contacts.*' => 'exists:contacts,id',
            'contact_groups' => 'nullable|array',
            'contact_groups.*' => 'exists:contact_groups,id',
            'contact_files' => 'nullable|array',
            'contact_files.*' => 'file|mimes:csv,xlsx,xls|max:10240',
            'contact_file' => 'nullable|file|mimes:csv,xlsx,xls|max:10240',
            'contact_data' => 'nullable|array',
            'contact_data.phone_number' => 'required_with:contact_data|string|max:255',
            'contact_data.full_name' => 'nullable|string|max:255',
            'contact_data.email' => 'nullable|email|max:255',
            'contact_data.address' => 'nullable|string',
            'contact_data.groups' => 'nullable|array',
            'contact_data.groups.*' => 'exists:contact_groups,id',
        ];
    }

    /**
     * Configure the validator instance.
     *
     * @param  \Illuminate\Validation\Validator  $validator
     * @return void
     */
    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            // Check if both content and template_id are provided
            if ($this->filled('content') && $this->filled('template_id')) {
                $validator->errors()->add(
                    'content',
                    'You can only provide either template content or campaign content, not both.'
                );
            }
    
            // Only require contact sources for new campaigns, not updates
            if ($this->isMethod('POST')) {
                // Ensure at least one contact source is provided
                $hasContacts = 
                    !empty($this->input('contacts')) || 
                    !empty($this->input('contact_groups')) || 
                    $this->hasFile('contact_files') || 
                    $this->hasFile('contact_file');
    
                if (!$hasContacts) {
                    $validator->errors()->add(
                        'contacts', 
                        'You must provide at least one contact source: individual contacts, contact groups, contact files.'
                    );
                }
            }
        });
    }
}