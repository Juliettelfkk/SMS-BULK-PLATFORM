<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class InstantSMSRequest extends FormRequest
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

    public function rules()
    {
        return [
            'message' => 'required|string',
            'status' => 'required|string|in:pending,processing,completed,failed',
            'total_recipients' => 'required|integer',
            'completed_recipients' => 'required|integer',
            'failed_recipients' => 'required|integer',
            'user_id' => 'required|exists:users,id',
            'sent_at' => 'nullable|date',
            'contact_ids' => 'nullable|array',
            'contact_ids.*' => 'exists:contacts,id',
            'group_ids' => 'nullable|array',
            'group_ids.*' => 'exists:contact_groups,id',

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
}
