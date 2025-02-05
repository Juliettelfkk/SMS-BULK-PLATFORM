<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TemplateRequest;
use App\Http\Resources\TemplateResource;
use App\Models\Template;
use App\Services\Template\TemplateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Exports\BaseExport;
use Illuminate\Validation\ValidationException;

class TemplateController extends Controller
{
    protected $templateService;

    public function __construct(TemplateService $templateService)
    {
        $this->templateService = $templateService;
    }

    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 10);
        $search = $request->input('search');
        $filters = $request->input('filters', []);
        $format = $request->input('format', null); // Get format (csv or xlsx)

        // If a format is requested, export the data
        if ($format && in_array($format, ['csv', 'xlsx'])) {
            // Call the export method from BaseExport
            return (new BaseExport())->export(Template::class, $format);
        }

        $templates = $this->templateService->getAllTemplates($perPage, $search , $filters);

        //return response()->json($templates); we use TemplateResource instead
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
    public function store(TemplateRequest $request)
    {

            // $validated = $request->validate([
            //     'name' => 'required|string|max:255|unique:templates',
            //     'content' => 'required|string',
            //     'type' => 'required|in:static,dynamic',
            //     'language' => 'required|string',
            //     'character_count' => 'required|integer',
            //     'variables' => 'nullable|array',
            // ]);
            $validated = $request->validated();

            $template = $this->templateService->storeTemplate($validated);

            return new TemplateResource($template);

    }

    // Show a single template
    public function show( $id)
    {
        $template = $this->templateService->getTemplateById($id);
        return new TemplateResource($template);
    }

    // Update an existing template
    public function update(TemplateRequest $request, $id)
    {
        //instead of rewritting the validation in both update and store we can use a TemplateRequest that will be used in both
        // $validated = $request->validate([
        //     'name' => 'required|string|max:255|unique:templates,name,' . $id,
        //     'content' => 'required|string',
        //     'type' => 'required|in:static,dynamic',
        //     'language' => 'required|string',
        //     'variables' => 'nullable|array',
        // ]);
        $validated = $request->validated();

        $template = $this->templateService->updateTemplate($id, $validated);

        return new TemplateResource($template);
    }

    // Delete a template
    public function destroy($id):JsonResponse
    {
        $this->templateService->deleteTemplate($id);

        return response()->json(['message' => 'Template deleted successfully.']);
    }

    public function getStandardVariables(): JsonResponse
    {


        $standardVariables = $this->templateService->getStandardVariables();
        return response()->json([
            'data' => $standardVariables,
            'message' => 'Standard variables retrieved successfully'
        ]);

    }
}
