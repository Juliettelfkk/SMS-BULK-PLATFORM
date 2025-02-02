<?php

namespace App\Services\Template;
use App\Models\Template;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Auth;


class TemplateService
{


    // Get all templates with optional search and pagination
    public function getAllTemplates($perPage, $search = null)
    {
        $query = Template::query();

        if ($search) {
            $query->where('name', 'like', '%' . $search . '%')
                ->orWhere('content', 'like', '%' . $search . '%')
                ->orWhere('type', 'like', '%' . $search . '%')
                ->orWhere('language', 'like', '%' . $search . '%')
                ->orWhere('character_count', 'like', '%' . $search . '%')
                ->orWhere('variables', 'like', '%' . $search . '%');
        }

        return $query->paginate($perPage);
    }

    // Store a new template
    public function storeTemplate($validatedData)
    {
        preg_match_all('/\{(\w+)\}/', $validatedData['content'], $matches);
        $extractedVariables = array_unique($matches[1]);

        $user = Auth::user();

        // Create and return the template
        return Template::create([
            'name' => $validatedData['name'],
            'content' => $validatedData['content'],
            'type' => $validatedData['type'],
            'variables' => $extractedVariables,
            'language' => $validatedData['language'],
            'character_count' => Str::length($validatedData['content']),
            'user_id' => $user->id,
        ]);
    }

    // Update an existing template
    public function updateTemplate($id, $validatedData)
    {
        $validatedData['character_count'] = Str::length($validatedData['content']);
        $template = Template::findOrFail($id);
        $template->update($validatedData);

        return $template;
    }

    // Delete a template
    public function deleteTemplate($id)
    {
        $template = Template::findOrFail($id);
        $template->delete();
    }
    public function getTemplateById($id)
    {
        return Template::findOrFail($id);
    }

    public function getStandardVariables(){
        $standardVariables = config('templates.standard_variables');

        return $standardVariables;
    }


}



?>
