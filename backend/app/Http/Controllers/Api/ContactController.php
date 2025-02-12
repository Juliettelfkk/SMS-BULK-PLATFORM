<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaginationResource;
use App\Services\Contact\ContactService;
use App\Models\Contact;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;

class ContactController extends Controller
{
    use ApiResponse;

    protected $contactService;

    public function __construct(ContactService $contactService)
    {
        $this->contactService = $contactService;
    }

    public function index(Request $request)
    {
        try {
            $perPage = $request->input('per_page', 10);
            $search = $request->input('search');
            $filters = $request->input('filters', []);

            $contacts = $this->contactService->getAllContacts($perPage, $search, $filters);

            return new PaginationResource($contacts);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'full_name' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone_number' => 'required|string|max:255|unique:contacts',
            'address' => 'nullable|string',
            'groups' => 'nullable|array',
            'groups.*' => 'integer|exists:contact_groups,id'
        ]);

        try {
            $contact = $this->contactService->createContact($validated);
            return $this->successResponse($contact, 'Contact created successfully', 201);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function update(Request $request, Contact $contact)
    {
        $validated = $request->validate([
            'full_name' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone_number' => 'required|string|max:255',
            'address' => 'nullable|string',
            'groups' => 'nullable|array',
            'groups.*' => 'exists:contact_groups,id'
        ]);

        try {
            $contact = $this->contactService->updateContact($contact, $validated);
            return $this->successResponse($contact, 'Contact updated successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function destroy(Contact $contact)
    {
        try {
            $this->contactService->deleteContact($contact);
            return $this->successResponse(null, 'Contact deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function import(Request $request)
    {
        $request->validate([
            'contacts' => 'required|array',
            'contacts.*.phone_number' => 'required|string|max:255',
            'contacts.*.full_name' => 'nullable|string|max:255',
            'contacts.*.email' => 'nullable|email|max:255',
            'contacts.*.address' => 'nullable|string',
            'groups' => 'nullable|array',
            'groups.*' => 'exists:contact_groups,id'
        ]);

        try {
            $contacts = $this->contactService->importContacts(
                $request->input('contacts'),
                $request->input('groups', [])
            );
            return $this->successResponse($contacts, 'Contacts imported successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
}
