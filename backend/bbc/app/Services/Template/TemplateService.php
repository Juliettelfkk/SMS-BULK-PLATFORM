<?php

namespace App\Services\Template;
use App\Models\Template;
use App\Traits\QueryFilterTrait;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Auth;

class TemplateService
{
    use QueryFilterTrait;

    public function getAllTemplates($perPage, $search = null, $filters = [])
    {
        $query = Template::query();
        $this->applyTemplateSearch($query, $search);
        // Apply filters using QueryFilterTrait
        $this->applyFilters($query, $filters);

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
