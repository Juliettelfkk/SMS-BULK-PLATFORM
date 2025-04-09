<?php

namespace App\Http\Requests\Contact;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateContactRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'full_name' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone_number' => [
                'required',
                'string',
                'size:12',
                'regex:/^213[57]\d{8}$/',
                Rule::unique('contacts')->ignore($this->route('contact')),
            ],
            'address' => 'nullable|string',
            'groups' => 'nullable|array',
            'groups.*' => 'integer|exists:contact_groups,id'
        ];
    }
}
