<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;
use App\Enums\TemplateLanguage;


class TemplateRequest extends FormRequest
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
        $templateId = $this->route('template');

        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('templates')->ignore($templateId),
            ],
            'content' => 'required|string',
            'type' => 'required|in:static,dynamic',
            'language' => ['required', new Enum(TemplateLanguage::class)],
            'character_count' => 'required|integer',
            'variables' => 'nullable|array',
        ];
    }
}
