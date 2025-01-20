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
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 10);
        $search = $request->input('search');
        // $templates = Template::paginate($perPage);
        $query = Template::query();

        if ($search) {
            $query->where('name', 'like', '%' . $search . '%')
                ->orWhere('content', 'like', '%' . $search . '%')
                ->orWhere('type', 'like', '%' . $search . '%')
                ->orWhere('language', 'like', '%' . $search . '%')
                ->orWhere('character_count', 'like', '%' . $search . '%')
                ->orWhere('variables', 'like', '%' . $search . '%');
        }

        $templates = $query->paginate($perPage);


        // additional() method is used to add custom pagination data to the respons
        return TemplateResource::collection($templates)->additional([
            'pagination' => [
                'total' => $templates->total(),
                'per_page' => $templates->perPage(),
                'current_page' => $templates->currentPage(),
                'last_page' => $templates->lastPage(),
            ]
        ]);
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
            'variables' => 'nullable|array', // This is optional now
        ]);

        // Extract variables from the content string
        preg_match_all('/\{(\w+)\}/', $validated['content'], $matches);
        $extractedVariables = array_unique($matches[1]);

        $user = auth()->user();

        // Create a new template
        $template = Template::create([
            'name' => $validated['name'],
            'content' => $validated['content'],
            'type' => $validated['type'],
            'variables' => $extractedVariables,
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
