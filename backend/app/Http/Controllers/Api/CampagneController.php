<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaginationResource;
use App\Services\Campagne\CampagneService;
use App\Models\Campagne;
use App\Models\Contact;
use App\Models\ContactGroup;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;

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
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'template_id' => 'nullable|exists:templates,id',
            'type_id' => 'nullable|exists:types,id',
            'scheduled_at' => 'nullable|date|after:now',
            'contacts' => 'nullable|array',
            'contacts.*' => 'exists:contacts,id',
            'contact_groups' => 'nullable|array',
            'contact_groups.*' => 'exists:contact_groups,id'
        ]);

        try {
            $campagne = $this->campagneService->createCampagne($validated);
            return $this->successResponse($campagne, 'Campagne created successfully', 201);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function update(Request $request, Campagne $campagne)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'template_id' => 'nullable|exists:templates,id',
            'type_id' => 'nullable|exists:types,id',
            'scheduled_at' => 'nullable|date|after:now',
            'contacts' => 'nullable|array',
            'contacts.*' => 'exists:contacts,id'
        ]);

        try {
            $campagne = $this->campagneService->updateCampagne($campagne, $validated);
            return $this->successResponse($campagne, 'Campagne updated successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function show(Campagne $campagne)
    {
        try {
            $campagne = $this->campagneService->getCampagne($campagne);
            return $this->successResponse($campagne, 'Campagne retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function destroy(Campagne $campagne)
    {
        try {
            $this->campagneService->deleteCampagne($campagne);
            return $this->successResponse(null, 'Campagne deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function attachContacts(Request $request, Campagne $campagne)
    {
        $validated = $request->validate([
            'contacts' => 'required|array',
            'contacts.*' => 'exists:contacts,id'
        ]);

        try {
            $campagne->contacts()->attach($validated['contacts']);
            return $this->successResponse(null, 'Contacts attached successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function detachContact(Campagne $campagne, $contactId)
    {
        try {
            $campagne->contacts()->detach($contactId);
            return $this->successResponse(null, 'Contact detached successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function attachContactGroups(Request $request, Campagne $campagne)
    {
        $validated = $request->validate([
            'groups' => 'required|array',
            'groups.*' => 'exists:contact_groups,id'
        ]);

        try {
            $contacts = ContactGroup::whereIn('id', $validated['groups'])
                ->with('contacts')
                ->get()
                ->pluck('contacts')
                ->flatten()
                ->pluck('id')
                ->unique();

            $campagne->contacts()->syncWithoutDetaching($contacts);
            return $this->successResponse(null, 'Contact groups attached successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function getStatus(Campagne $campagne)
    {
        try {
            $campagne = $this->campagneService->getCampagne($campagne);
            return response()->json([
                'message' => "Campaign is now {$campagne->status}.",
                'status' => $campagne->status
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}
