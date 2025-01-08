<?php

namespace App\Http\Controllers\Api;
use Illuminate\Support\Str;
use App\Http\Controllers\Controller;
use App\Http\Resources\TemplateResource;
use App\Models\Template;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TemplateController extends Controller
{

      // Get all templatesa
      public function index()
      {
        $templates = Template::all();
        return TemplateResource::collection($templates);
    }

    // Store a new template
    public function store(Request $request)
    {
        // Validate input directly in the controller
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'content' => 'required|string',
            'type' => 'required|in:static,dynamic',
            'language' => 'required|string',
            'character_count' => 'required|integer',
            'variables' => 'nullable|array', // Only for dynamic templates
            
        ]);
        $user = auth()->user();

        // Create a new template
        $template = Template::create([
            'name' => $validated['name'],
            'content' => $validated['content'],
            'type' => $validated['type'],
            'variables' => $validated['variables'] ?? null,
            'language' => $validated['language'],
            'character_count' => Str::length($validated['content']),
            'user_id' => $user->id,
        ]);

        return new TemplateResource($template);
    }

    // Show a single template
    public function show($id)
    {
        $template = Template::findOrFail($id);
        return new TemplateResource($template);
    }

    public function update(Request $request, $id)
    {
        // Validate input directly in the controller
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'content' => 'required|string',
            'type' => 'required|in:static,dynamic',
            'language' => 'required|string',
            'variables' => 'nullable|array',
        ]);
        $validated['character_count'] = Str::length($validated['content']);
        $template = Template::findOrFail($id);
        $template->update($validated);

        return new TemplateResource($template);
    }


    public function destroy($id)
    {
        $template = Template::findOrFail($id);
        $template->delete();

        return response()->json(['message' => 'Template deleted successfully.']);
    }


}