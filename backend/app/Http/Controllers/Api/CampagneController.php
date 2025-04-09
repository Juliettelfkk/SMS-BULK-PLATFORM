<?php

namespace App\Http\Controllers\Api;

use App\Services\Campagne\CampaignProcessorService;
use App\Http\Controllers\Controller;
use App\Http\Requests\CampagneRequest;
use App\Http\Resources\CampagneResource;
use App\Http\Resources\CampaignRecipientResource;
use App\Http\Resources\PaginationResource;
use App\Services\Campagne\CampagneService;
use App\Models\Campagne;
use App\Models\Contact;
use App\Models\ContactGroup;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class CampagneController extends Controller
{
    use ApiResponse;

    protected $campagneService;

    public function __construct(CampagneService $campagneService)
    {
        $this->campagneService = $campagneService;
    }

    /**
     * Display a listing of campaigns
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request)
    {
        try {
            $perPage = $request->input('per_page', 10);
            $search = $request->input('search');
            $filters = $request->input('filters', []);
            $format = $request->input('format', null);

            if ($format && in_array($format, ['csv', 'xlsx'])) {
                return (new \App\Exports\BaseExport())->export(Campagne::class, $format);
            }


            $campagnes = $this->campagneService->getAllCampagnes($perPage, $search, $filters);

            // Return with the original structure that matches what the frontend expects
            return response()->json([
                'status' => 'success',
                'message' => 'Campaigns retrieved successfully',
                'data' => CampagneResource::collection($campagnes)->collection,
                'pagination' => [
                    'total' => $campagnes->total(),
                    'per_page' => $campagnes->perPage(),
                    'current_page' => $campagnes->currentPage(),
                    'last_page' => $campagnes->lastPage(),
                ]
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Store a newly created campaign in storage.
     * 
     * @param CampagneRequest $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(CampagneRequest $request)
    {
        try {
            // Get all the validated data
            $data = $request->validated();
            
            // Add any files that were sent in the request
            if ($request->hasFile('contact_files')) {
                $data['contact_files'] = $request->file('contact_files');
            } elseif ($request->hasFile('contact_file')) {
                $data['contact_file'] = $request->file('contact_file');
            }
            
            // Log the request for debugging
            Log::info('Creating campaign with data', [
                'name' => $data['name'] ?? 'Not provided',
                'content' => isset($data['content']) ? 'Content provided' : 'No content',
                'template_id' => $data['template_id'] ?? 'No template',
                'has_contacts' => !empty($data['contacts']),
                'has_groups' => !empty($data['contact_groups']),
                'has_files' => !empty($data['contact_files'] ?? $data['contact_file'] ?? []),
                'file_count' => !empty($data['contact_files']) ? count($data['contact_files']) : 
                               (!empty($data['contact_file']) ? 1 : 0)
            ]);
            
            $campagne = $this->campagneService->createCampagne($data);
            return $this->successResponse(new CampagneResource($campagne), 'Campaign created successfully', 201);
        } catch (\Exception $e) {
            Log::error('Error creating campaign: ' . $e->getMessage(), [
                'exception' => $e
            ]);
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Update the specified campaign in storage.
     * 
     * @param CampagneRequest $request
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(CampagneRequest $request, Campagne $campagne)
    {
        try {
            // Get all the validated data
            $data = $request->validated();
            
            // Add any files that were sent in the request
            if ($request->hasFile('contact_files')) {
                $data['contact_files'] = $request->file('contact_files');
            } elseif ($request->hasFile('contact_file')) {
                $data['contact_file'] = $request->file('contact_file');
            }
            
            // Log the request for debugging
            Log::info('Updating campaign with data', [
                'campaign_id' => $campagne->id,
                'name' => $data['name'] ?? 'Not changed',
                'content' => isset($data['content']) ? 'Content provided' : 'No content change',
                'template_id' => $data['template_id'] ?? 'No template change',
                'has_contacts' => !empty($data['contacts']),
                'has_groups' => !empty($data['contact_groups']),
                'has_files' => !empty($data['contact_files'] ?? $data['contact_file'] ?? []),
                'file_count' => !empty($data['contact_files']) ? count($data['contact_files']) : 
                               (!empty($data['contact_file']) ? 1 : 0)
            ]);
            
            $updatedCampagne = $this->campagneService->updateCampagne($campagne, $data);
            return $this->successResponse(new CampagneResource($updatedCampagne), 'Campaign updated successfully');
        } catch (\Exception $e) {
            Log::error('Error updating campaign: ' . $e->getMessage(), [
                'campaign_id' => $campagne->id,
                'exception' => $e
            ]);
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Display the specified campaign
     * 
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Campagne $campagne)
    {
        try {
            // Load relationships, but manage contacts carefully to avoid large responses
            $campagne = $this->campagneService->getCampagne($campagne);
            
            // Return with original response structure
            return response()->json([
                'status' => 'success',
                'message' => 'Campaign retrieved successfully',
                'data' => new CampagneResource($campagne)
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Remove the specified campaign from storage.
     * 
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Campagne $campagne)
    {
        try {
            $this->campagneService->deleteCampagne($campagne);
            return $this->successResponse(null, 'Campaign deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function recipients(Request $request, Campagne $campagne)
    {
        try {
            $perPage = $request->input('per_page', 50);
            $status = $request->input('status');
    
            // Get blacklisted phone numbers - do this up front since we'll need it for both scenarios
            $blacklistedNumbers = \App\Models\Blacklist::pluck('phone_number')->toArray();
    
            // Get campaign recipients from database
            $recipients = $this->campagneService->getCampaignRecipients($campagne, $perPage, $status);
    
            // If it's a collection (from files) instead of a LengthAwarePaginator
            if ($recipients instanceof \Illuminate\Support\Collection) {
                // Create a temporary array to track unique phone numbers
                $uniquePhoneNumbers = [];
                $filteredRecipients = $recipients->filter(function ($recipient) use (&$uniquePhoneNumbers, $blacklistedNumbers, $campagne) {
                    // Access the phone number property based on object structure
                    $phoneNumber = $recipient->contact->phone_number;
                    
                    // Skip if blacklisted (either globally or for this campaign)
                    if (in_array($phoneNumber, $blacklistedNumbers) || 
                        $this->isContactBlacklisted($campagne, $phoneNumber)) {
                        return false;
                    }
                    
                    // Skip if duplicate
                    if (in_array($phoneNumber, $uniquePhoneNumbers)) {
                        return false;
                    }
                    
                    // Add to our tracking array and keep this recipient
                    $uniquePhoneNumbers[] = $phoneNumber;
                    return true;
                });
                
                // Return the filtered collection (no duplicates, no blacklisted)
                return response()->json([
                    'status' => 'success',
                    'message' => 'Recipients retrieved from files (duplicates and blacklisted contacts removed)',
                    'data' => $filteredRecipients->values(),
                    'pagination' => null
                ]);
            }
    
            // For database recipients, we need to filter out blacklisted contacts
            // Get the data before pagination to filter
            $allRecipients = $campagne->campaignRecipients()->with('contact')->get();
            
            // Filter out blacklisted contacts
            $filteredRecipients = $allRecipients->filter(function ($recipient) use ($blacklistedNumbers, $campagne) {
                // Skip if no contact relation or no phone number
                if (!$recipient->contact || empty($recipient->contact->phone_number)) {
                    return false;
                }
                
                $phoneNumber = $recipient->contact->phone_number;
                
                // Skip if blacklisted (either globally or for this campaign)
                return !in_array($phoneNumber, $blacklistedNumbers) && 
                       !$this->isContactBlacklisted($campagne, $phoneNumber);
            });
            
            // Apply status filter if needed
            if ($status) {
                $filteredRecipients = $filteredRecipients->where('status', $status);
            }
            
            // Manually paginate the filtered collection
            $page = $request->input('page', 1);
            $paginatedRecipients = $filteredRecipients->forPage($page, $perPage);
            
            // Create a custom LengthAwarePaginator
            $paginator = new \Illuminate\Pagination\LengthAwarePaginator(
                $paginatedRecipients->values(),
                $filteredRecipients->count(),
                $perPage,
                $page,
                ['path' => $request->url(), 'query' => $request->query()]
            );
            
            return new PaginationResource(
                CampaignRecipientResource::collection($paginator)
                    ->additional([
                        'pagination' => [
                            'total' => $paginator->total(),
                            'per_page' => $paginator->perPage(),
                            'current_page' => $paginator->currentPage(),
                            'last_page' => $paginator->lastPage()
                        ]
                    ])
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
    /**
     * Add contacts to campaign
     * 
     * @param Request $request
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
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
 * Check if contact is blacklisted for the campaign
 * 
 * @param Campagne $campaign
 * @param string $phoneNumber
 * @return bool
 */
protected function isContactBlacklisted(Campagne $campaign, $phoneNumber): bool
{
    // Check global blacklist (block_all_campaigns = true)
    $globallyBlacklisted = \App\Models\Blacklist::where('phone_number', $phoneNumber)
        ->where('block_all_campaigns', true)
        ->exists();
        
    if ($globallyBlacklisted) {
        return true;
    }
    
    // Check campaign-specific blacklist
    $campaignBlacklisted = \App\Models\Blacklist::where('phone_number', $phoneNumber)
        ->where('campaign_id', $campaign->id)
        ->where('block_all_campaigns', false)
        ->exists();
        
    return $campaignBlacklisted;
}
    /**
     * Process and send a campaign to all recipients
     *
     * @param Request $request
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
     */
    public function send(Request $request, Campagne $campagne)
    {
        try {
            // Process the campaign
            $result = $this->campagneService->processCampaign($campagne);
            
            // Check if processing was successful
            if ($result['success']) {
                return $this->successResponse($result, 'Campaign sent successfully');
            } else {
                return $this->errorResponse($result['error'], 422);
            }
        } catch (\Exception $e) {
            // Log the error
            Log::error("Failed to send campaign", [
                'campaign_id' => $campagne->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Add contact groups to campaign
     * 
     * @param Request $request
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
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
     * 
     * @param Request $request
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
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
                'contact_files' => [$request->file('file')],
                'contact_groups' => $request->input('groups', [])
            ]);

            return $this->successResponse(null, 'Contact file uploaded and processed successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Add a single contact to the campaign
     * 
     * @param Request $request
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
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

    /**
     * Get contact files for a campaign
     * 
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
     */
    public function getContactFiles(Campagne $campagne)
    {
        try {
            $files = $campagne->contact_files ?? [];
            
            // Add download URLs
            foreach ($files as &$file) {
                $file['download_url'] = route('api.campagnes.download-file', [
                    'campagne' => $campagne->id,
                    'fileId' => $file['id']
                ]);
            }
            
            return $this->successResponse($files, 'Contact files retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
    
    /**
     * Download a contact file from a campaign
     * 
     * @param Campagne $campagne
     * @param int $fileId
     * @return \Illuminate\Http\Response|\Illuminate\Http\JsonResponse
     */
    public function downloadContactFile(Campagne $campagne, $fileId)
    {
        try {
            $file = $this->campagneService->getContactFile($campagne, (int)$fileId);
            
            if (!$file || empty($file['content'])) {
                return $this->errorResponse('File not found', 404);
            }
            
            // Decode base64 content
            $content = base64_decode($file['content']);
            
            // Set response headers
            $headers = [
                'Content-Type' => $file['mime_type'] ?? 'application/octet-stream',
                'Content-Disposition' => 'attachment; filename="' . $file['original_filename'] . '"',
                'Content-Length' => strlen($content),
            ];
            
            // Return file download
            return response($content, 200, $headers);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
    
    /**
     * Delete a contact file from a campaign
     * 
     * @param Campagne $campagne
     * @param int $fileId
     * @return \Illuminate\Http\JsonResponse
     */
    public function deleteContactFile(Campagne $campagne, $fileId)
    {
        try {
            $success = $campagne->removeContactFile((int)$fileId);
            
            if (!$success) {
                return $this->errorResponse('File not found', 404);
            }
            
            return $this->successResponse(null, 'Contact file deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
    
    /**
     * Import contacts from a file previously uploaded to the campaign
     * 
     * @param Request $request
     * @param Campagne $campagne
     * @param int $fileId
     * @return \Illuminate\Http\JsonResponse
     */
    public function importContactsFromFile(Request $request, Campagne $campagne, $fileId)
    {
        $validator = Validator::make($request->all(), [
            'groups' => 'nullable|array',
            'groups.*' => 'exists:contact_groups,id'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors()->toArray(), 'Validation error', 422);
        }

        try {
            $result = $this->campagneService->importContactsFromCampaignFile(
                $campagne, 
                (int)$fileId, 
                $request->input('groups', [])
            );
            
            return $this->successResponse($result, 'Contacts imported from file successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
}