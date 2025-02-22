<?php

namespace App\Http\Controllers\Api;

use App\Exports\BaseExport;
use App\Http\Controllers\Controller;
use App\Http\Resources\PaginationResource;
use App\Models\ContactGroup;
use App\Services\Contact\ContactGroupService;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;

class ContactGroupController extends Controller
{
    use ApiResponse;

    protected $groupService;

    public function __construct(ContactGroupService $groupService)
    {
        $this->groupService = $groupService;
    }

    public function index(Request $request)
    {
        try {
            $perPage = $request->input('per_page', 10);
            $search = $request->input('search');
            $filters = $request->input('filters', []);
            $format = $request->input('format', null); // Get format (csv or xlsx)

            // If a format is requested, export the data
            if ($format && in_array($format, ['csv', 'xlsx'])) {
                // Call the export method from BaseExport
                return (new BaseExport())->export(ContactGroup::class, $format);
            }

            $groups = $this->groupService->getAllGroups($perPage, $search, $filters);
            return new PaginationResource($groups);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'contacts' => 'nullable|array',
            'contacts.*' => 'exists:contacts,id'
        ]);

        try {
            $group = $this->groupService->createGroup($validated);
            return $this->successResponse($group, 'Contact group created successfully', 201);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function update(Request $request, ContactGroup $group)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'contacts' => 'nullable|array',
            'contacts.*' => 'exists:contacts,id'
        ]);

        try {
            $group = $this->groupService->updateGroup($group, $validated);
            return $this->successResponse($group, 'Contact group updated successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function destroy(ContactGroup $group)
    {
        try {
            $this->groupService->deleteGroup($group);
            return $this->successResponse(null, 'Contact group deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function addContacts(Request $request, ContactGroup $group)
    {
        $validated = $request->validate([
            'contacts' => 'required|array',
            'contacts.*' => 'exists:contacts,id'
        ]);

        try {
            $group = $this->groupService->addContacts($group, $validated['contacts']);
            return $this->successResponse($group, 'Contacts added to group successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function removeContacts(Request $request, ContactGroup $group)
    {
        $validated = $request->validate([
            'contacts' => 'required|array',
            'contacts.*' => 'exists:contacts,id'
        ]);

        try {
            $group = $this->groupService->removeContacts($group, $validated['contacts']);
            return $this->successResponse($group, 'Contacts removed from group successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
}
