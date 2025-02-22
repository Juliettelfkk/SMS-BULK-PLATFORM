<?php

namespace App\Http\Requests\Contact;

use Illuminate\Foundation\Http\FormRequest;

class ImportContactsRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'contacts' => 'required|array',
            'contacts.*.phone_number' => 'required|string|max:255',
            'contacts.*.full_name' => 'nullable|string|max:255',
            'contacts.*.email' => 'nullable|email|max:255',
            'contacts.*.address' => 'nullable|string',
            'groups' => 'nullable|array',
            'groups.*' => 'integer|exists:contact_groups,id'
        ];
    }
}
