<?php

namespace App\Http\Controllers\Api;

use App\Exports\BaseExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\TypeRequest;
use App\Http\Resources\TypeResource;
use App\Models\Type;
use App\Services\Type\TypeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class TypeController extends Controller
{
    protected TypeService $typeService;

    public function __construct(TypeService $typeService)
    {
        $this->typeService = $typeService;
    }

    public function index(Request $request): ResourceCollection|JsonResponse
    {
        $perPage = $request->input('per_page', 10);
        $search = $request->input('search');
        $filters = $request->input('filters', []);
        $format = $request->input('format');

        // Export handling
        if ($format && in_array($format, ['csv', 'xlsx'])) {
            $query = $this->typeService->buildBaseQuery($search, $filters);
            return (new BaseExport($query))->export($format);
        }

        $types = $this->typeService->getAllTypes($perPage, $search, $filters);

        return TypeResource::collection($types)->additional([
            'meta' => $this->paginationMeta($types)
        ]);
    }

    public function store(TypeRequest $request): JsonResponse
    {
        $type = $this->typeService->storeType($request->validated());

        return response()->json([
            'message' => 'Type created successfully!',
            'data' => new TypeResource($type)
        ], 201);
    }

    public function show(Type $type): TypeResource
    {
        return new TypeResource($type->load('campagnes'));
    }


    public function update(TypeRequest $request, Type $type): JsonResponse
    {
        $updatedType = $this->typeService->updateType($type, $request->validated());

        return response()->json([
            'message' => 'Type updated successfully!',
            'data' => new TypeResource($updatedType)
        ]);
    }

    public function destroy(Type $type): JsonResponse
    {
        $this->typeService->deleteType($type);
        return response()->json(['message' => 'Type deleted successfully']);
    }

    protected function paginationMeta($paginator): array
    {
        return [
            'pagination' => [
                'total' => $paginator->total(),
                'per_page' => $paginator->perPage(),
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
            ]
        ];
    }
}
