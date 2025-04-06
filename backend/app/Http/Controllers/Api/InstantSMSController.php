<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\InstantSMSRequest;
use App\Http\Resources\InstantSMSResource;
use App\Models\InstantSMS;
use App\Services\instantSMS\InstantSMSService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use App\Traits\ApiResponse;


class InstantSMSController extends Controller
{
    use ApiResponse;
    protected $instantSMSService;

    public function __construct(InstantSMSService $instantSMSService)
    {
        $this->instantSMSService = $instantSMSService;
    }

    /**
     * Display a listing of instant SMS messages.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('per_page', 10);
        $search = $request->get('search');
        $filters = $request->input('filters', []);
        $format = $request->input('format', null);

        $smsList = $this->instantSMSService->getAllInstantSMS($perPage, $search, $filters);

        return InstantSMSResource::collection($smsList)
            ->additional([
                'pagination' => [
                    'total' => $smsList->total(),
                    'per_page' => $smsList->perPage(),
                    'current_page' => $smsList->currentPage(),
                    'last_page' => $smsList->lastPage(),
                ]
            ]);
    }


    public function show(InstantSMS $instantSMS)
    {
        $instantSMS->load(['contacts', 'user', 'groups']);

        return new InstantSMSResource($instantSMS);
    }

    /**
     * Store a newly created instant SMS.
     */
    public function store(InstantSMSRequest $request)
    {
        $instantSMS = $this->instantSMSService->create($request->validated());
        $totalRecipients = $this->instantSMSService->calculateTotalRecipients($request->validated());

        return $this->successResponse([
            'data' => new InstantSMSResource($instantSMS),
            'total_recipients' => $totalRecipients
        ]);
    }

    /**
     * Update the specified instant SMS.
     */
    public function update(InstantSMSRequest $request, InstantSMS $instantSMS)
    {
        $updated = $this->instantSMSService->update($instantSMS, $request->validated());
        $totalRecipients = $this->instantSMSService->calculateTotalRecipients($request->validated());

        return $this->successResponse([
            'data' => new InstantSMSResource($updated),
            'total_recipients' => $totalRecipients
        ]);
    }


    /**
     * Remove the specified instant SMS.
     */
    public function destroy(InstantSMS $instantSMS)
    {
        try {
            $this->instantSMSService->delete($instantSMS);
            return $this->successResponse(null, 'SMS deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }


    public function stats(): JsonResponse
    {
        $stats = $this->instantSMSService->getStats();
        return response()->json($stats);
    }
}
