<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;


class TypeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }
    public function rules(): array
    {
        $typeId = $this->route('type');

        return [
            'name' => [
                'required',
                Rule::unique('types')->ignore($this->route('type'))
            ],
            'description' => 'nullable|string',
        ];
    }
}
