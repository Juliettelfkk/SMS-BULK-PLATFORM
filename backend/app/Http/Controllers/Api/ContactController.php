<?php

namespace App\Http\Controllers\Api;

use App\Exports\BaseExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Contact\ImportContactsRequest;
use App\Http\Requests\Contact\StoreContactRequest;
use App\Http\Requests\Contact\UpdateContactRequest;
use App\Http\Resources\ContactResource;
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
            $format = $request->input('format', null);
            if ($format && in_array($format, ['csv', 'xlsx'])) {
                return (new BaseExport())->export(Contact::class, $format);
            }

            $contacts = $this->contactService->getAllContacts($perPage, $search, $filters);

            return new PaginationResource($contacts);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(StoreContactRequest $request)
    {
        try {
            $contact = $this->contactService->createContact($request->validated());
            return $this->successResponse(
                new ContactResource($contact),
                'Contact created successfully',
                201
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function update(UpdateContactRequest $request, Contact $contact)
    {
        try {
            $contact = $this->contactService->updateContact(
                $contact,
                $request->validated()
            );

            return $this->successResponse(
                new ContactResource($contact),
                'Contact updated successfully'
            );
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

    public function import(ImportContactsRequest $request)
    {
        try {
            $contacts = $this->contactService->importContacts(
                $request->input('contacts'),
                $request->input('groups', [])
            );

            return $this->successResponse(
                ContactResource::collection($contacts),
                'Contacts imported successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
}
