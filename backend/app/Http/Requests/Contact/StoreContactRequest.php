<?php
namespace App\Http\Requests\Contact;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreContactRequest extends FormRequest{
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
            'unique:contacts,phone_number'
        ],
            'address' => 'nullable|string',
            'groups' => 'nullable|array',
            'groups.*' => 'integer|exists:contact_groups,id'
        ];
    }

}
