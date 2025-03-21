<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CampaigncResource;
use App\Http\Resources\CampaignRecipientResource;
use App\Http\Resources\PaginationResource;
use App\Services\Campagne\CampagneService;
use App\Models\Campagne;
use App\Models\Contact;
use App\Models\ContactGroup;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Validator;

class CampagneController extends Controller
{
    use ApiResponse;

    protected $campagneService;

    public function __construct(CampagneService $campagneService)
    {
        $this->campagneService = $campagneService;
    }

    public function index(Request $request)
    {
        try {
            $perPage = $request->input('per_page', 10);
            $search = $request->input('search');
            $filters = $request->input('filters', []);

            $campagnes = $this->campagneService->getAllCampagnes($perPage, $search, $filters);

            return new PaginationResource($campagnes);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'template_id' => 'nullable|exists:templates,id',
            'type_id' => 'nullable|exists:types,id',
            'scheduled_at' => 'nullable|date|after:now',
            'status' => 'required|in:active,inactive',

            // Optional recipient methods - at least one should be provided
            'contacts' => 'nullable|array',
            'contacts.*' => 'exists:contacts,id',
            'contact_groups' => 'nullable|array',
            'contact_groups.*' => 'exists:contact_groups,id',
            'contact_file' => 'nullable|file|mimes:csv,xlsx,xls|max:10240',
            'contact_data' => 'nullable|array',
            'contact_data.phone_number' => 'required_with:contact_data|string|max:255',
            'contact_data.full_name' => 'nullable|string|max:255',
            'contact_data.email' => 'nullable|email|max:255',
            'contact_data.address' => 'nullable|string',
            'contact_data.groups' => 'nullable|array',
            'contact_data.groups.*' => 'exists:contact_groups,id',
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors()->toArray(), 'Validation error', 422);
        }

        try {
            $campagne = $this->campagneService->createCampagne($request->all());
            return $this->successResponse($campagne, 'Campaign created successfully', 201);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function update(Request $request, Campagne $campagne)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'template_id' => 'nullable|exists:templates,id',
            'type_id' => 'nullable|exists:types,id',
            'scheduled_at' => 'nullable|date|after:now',
            'status' => 'required|in:active,inactive',

            // Optional recipient methods
            'contacts' => 'nullable|array',
            'contacts.*' => 'exists:contacts,id',
            'contact_groups' => 'nullable|array',
            'contact_groups.*' => 'exists:contact_groups,id',
            'contact_file' => 'nullable|file|mimes:csv,xlsx,xls|max:10240',
            'contact_data' => 'nullable|array',
            'contact_data.phone_number' => 'required_with:contact_data|string|max:255',
            'contact_data.full_name' => 'nullable|string|max:255',
            'contact_data.email' => 'nullable|email|max:255',
            'contact_data.address' => 'nullable|string',
            'contact_data.groups' => 'nullable|array',
            'contact_data.groups.*' => 'exists:contact_groups,id',
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors()->toArray(), 'Validation error', 422);
        }

        try {
            $campagne = $this->campagneService->updateCampagne($campagne, $request->all());
            return $this->successResponse($campagne, 'Campaign updated successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function show(Campagne $campagne)
    {
        try {
            $campagne = $this->campagneService->getCampagne($campagne);
            return $this->successResponse($campagne, 'Campaign retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function destroy(Campagne $campagne)
    {
        try {
            $this->campagneService->deleteCampagne($campagne);
            return $this->successResponse(null, 'Campaign deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Get campaign recipients
     */
    public function recipients(Request $request, Campagne $campagne)
    {
        try {
            $perPage = $request->input('per_page', 50);
            $status = $request->input('status');

            $recipients = $this->campagneService->getCampaignRecipients($campagne, $perPage, $status);

            return new PaginationResource(
                CampaignRecipientResource::collection($recipients)
                    ->additional([
                        'pagination' => [
                            'total' => $recipients->total(),
                            'per_page' => $recipients->perPage(),
                            'current_page' => $recipients->currentPage(),
                            'last_page' => $recipients->lastPage()
                        ]
                    ])
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get campaign statistics
     */
    public function stats(Campagne $campagne)
    {
        try {
            $stats = $this->campagneService->getCampaignStats($campagne);
            return $this->successResponse($stats, 'Campaign statistics retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Add contacts to campaign
     */
    public function addContacts(Request $request, Campagne $campagne)
    {
        $validator = Validator::make($request->all(), [
            'contacts' => 'required|array',
            'contacts.*' => 'exists:contacts,id'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors()->toArray(), 'Validation error', 422);
        }

        try {
            $campagne = $this->campagneService->updateCampagne($campagne, [
                'contacts' => $request->input('contacts')
            ]);
            return $this->successResponse(null, 'Contacts attached successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Add contact groups to campaign
     */
    public function addContactGroups(Request $request, Campagne $campagne)
    {
        $validator = Validator::make($request->all(), [
            'groups' => 'required|array',
            'groups.*' => 'exists:contact_groups,id'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors()->toArray(), 'Validation error', 422);
        }

        try {
            $campagne = $this->campagneService->updateCampagne($campagne, [
                'contact_groups' => $request->input('groups')
            ]);
            return $this->successResponse(null, 'Contact groups attached successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Upload a file with contacts to add to the campaign
     */
    public function uploadContacts(Request $request, Campagne $campagne)
    {
        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:csv,xlsx,xls|max:10240',
            'groups' => 'nullable|array',
            'groups.*' => 'exists:contact_groups,id'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors()->toArray(), 'Validation error', 422);
        }

        try {
            $campagne = $this->campagneService->updateCampagne($campagne, [
                'contact_file' => $request->file('file'),
                'groups' => $request->input('groups', [])
            ]);

            return $this->successResponse(null, 'Contact file uploaded and processed successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Add a single contact to the campaign
     */
    public function addContact(Request $request, Campagne $campagne)
    {
        $validator = Validator::make($request->all(), [
            'phone_number' => 'required|string|max:255',
            'full_name' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string',
            'groups' => 'nullable|array',
            'groups.*' => 'exists:contact_groups,id'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors()->toArray(), 'Validation error', 422);
        }

        try {
            $campagne = $this->campagneService->updateCampagne($campagne, [
                'contact_data' => $request->all()
            ]);

            return $this->successResponse(null, 'Contact added successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    // public function getStatus(Campagne $campagne)
    // {
    //     try {
    //         $campagne = $this->campagneService->getCampagne($campagne);
    //         return response()->json([
    //             'message' => "Campaign is now {$campagne->status}.",
    //             'status' => $campagne->status
    //         ]);
    //     } catch (\Exception $e) {
    //         return $this->errorResponse($e->getMessage(), 500);
    //     }
    // }
}
