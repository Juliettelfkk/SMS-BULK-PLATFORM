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
            'description' => 'nullable|string',
            'template_id' => 'nullable|exists:templates,id',
            'type_id' => 'nullable|exists:types,id',
            'scheduled_at' => 'nullable|date|after:now',
            'status' => 'required|in:active,inactive',

            // Optional recipient methods
            'contacts' => 'nullable|array',
            'contacts.*' => 'exists:contacts,id',
            'contact_groups' => 'nullable|array',
            'contact_groups.*' => 'exists:contact_groups,id',
            'contact_file' => 'nullable|file|mimes:csv,xlsx,xls|max:10240',
            'contact_data' => 'nullable|array',
            'contact_data.phone_number' => 'required_with:contact_data|string|max:255',
            'contact_data.full_name' => 'nullable|string|max:255',
            'contact_data.email' => 'nullable|email|max:255',
            'contact_data.address' => 'nullable|string',
            'contact_data.groups' => 'nullable|array',
            'contact_data.groups.*' => 'exists:contact_groups,id',

            // Ensure only one of 'description' or 'template_id' is provided
            'description' => [
                'nullable',
                function ($attribute, $value, $fail) {
                    if ($value && request()->input('template_id')) {
                        $fail('You can only provide either template content or campaign content, not both.');
                    }
                }
            ],

            'template_id' => [
                'nullable',
                function ($attribute, $value, $fail) {
                    if ($value && request()->input('description')) {
                        $fail('You can only provide either template content or campaign content, not both.');
                    }
                }
            ],

        ];
    }
}
