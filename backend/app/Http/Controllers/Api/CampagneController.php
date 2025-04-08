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
 * Import contacts from a file previously uploaded to the campaign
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
    /**
     * Display a listing of campaigns with optimized responses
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

    
    public function store(Request $request)
    {
        try {
            // Get all the request data
            $data = $request->all();
            
            // Handle file uploads with more flexible validation
            if ($request->hasFile('contact_files')) {
                $files = $request->file('contact_files');
                
                // Validate each file manually instead of using Laravel's validator
                foreach ($files as $index => $file) {
                    $extension = strtolower($file->getClientOriginalExtension());
                    
                    // Check if the extension is valid
                    if (!in_array($extension, ['csv', 'xlsx', 'xls'])) {
                        return $this->validationErrorResponse([
                            "contact_files.{$index}" => ["The file must be a CSV or Excel file (csv, xlsx, xls)."]
                        ], 'Validation error', 422);
                    }
                    
                    // Check file size (10MB max)
                    if ($file->getSize() > 10240 * 1024) {
                        return $this->validationErrorResponse([
                            "contact_files.{$index}" => ["The file may not be greater than 10MB."]
                        ], 'Validation error', 422);
                    }
                }
                
                $data['contact_files'] = $files;
            }
            
            // Log the request for debugging
            Log::info('Creating campaign with data', [
                'name' => $data['name'] ?? 'Not provided',
                'content' => isset($data['content']) ? 'Content provided' : 'No content',
                'template_id' => $data['template_id'] ?? 'No template',
                'has_contacts' => !empty($data['contacts']),
                'has_groups' => !empty($data['contact_groups']),
                'has_files' => !empty($data['contact_files']),
                'file_count' => !empty($data['contact_files']) ? count($data['contact_files']) : 0
            ]);
            
            // Validate the rest of the request data
            $validator = Validator::make($data, [
                'name' => 'required|string|max:255',
                'content' => 'nullable|string',
                'template_id' => 'nullable|exists:templates,id',
                'type_id' => 'required|exists:types,id',
                'status' => 'required|in:active,inactive',
                'scheduled_at' => 'nullable|date',
                'schedule_type' => 'nullable|in:date,cron',
                'cron_expression' => 'nullable|string',
                'contacts' => 'nullable|array',
                'contacts.*' => 'exists:contacts,id',
                'contact_groups' => 'nullable|array',
                'contact_groups.*' => 'exists:contact_groups,id',
            ]);
            
            if ($validator->fails()) {
                return $this->validationErrorResponse($validator->errors()->toArray(), 'Validation error', 422);
            }
            
            $campagne = $this->campagneService->createCampagne($data);
            return $this->successResponse($campagne, 'Campaign created successfully', 201);
        } catch (\Exception $e) {
            Log::error('Error creating campaign: ' . $e->getMessage(), [
                'exception' => $e
            ]);
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
    public function update(Request $request, Campagne $campagne)
    {
        try {
            // Get all the request data
            $data = $request->all();
            
            // Handle file uploads with more flexible validation
            if ($request->hasFile('contact_files')) {
                $files = $request->file('contact_files');
                
                // Validate each file manually
                foreach ($files as $index => $file) {
                    $extension = strtolower($file->getClientOriginalExtension());
                    
                    // Check if the extension is valid
                    if (!in_array($extension, ['csv', 'xlsx', 'xls'])) {
                        return $this->validationErrorResponse([
                            "contact_files.{$index}" => ["The file must be a CSV or Excel file (csv, xlsx, xls)."]
                        ], 'Validation error', 422);
                    }
                    
                    // Check file size (10MB max)
                    if ($file->getSize() > 10240 * 1024) {
                        return $this->validationErrorResponse([
                            "contact_files.{$index}" => ["The file may not be greater than 10MB."]
                        ], 'Validation error', 422);
                    }
                }
                
                $data['contact_files'] = $files;
            }
            
            // Log the request for debugging
            Log::info('Updating campaign with data', [
                'campaign_id' => $campagne->id,
                'name' => $data['name'] ?? 'Not provided',
                'content' => isset($data['content']) ? 'Content provided' : 'No content',
                'template_id' => $data['template_id'] ?? 'No template',
                'has_contacts' => !empty($data['contacts']),
                'has_groups' => !empty($data['contact_groups']),
                'has_files' => !empty($data['contact_files']),
                'file_count' => !empty($data['contact_files']) ? count($data['contact_files']) : 0
            ]);
            
            // Validate the request
            $validator = Validator::make($data, [
                'name' => 'sometimes|required|string|max:255',
                'content' => 'nullable|string',
                'template_id' => 'nullable|exists:templates,id',
                'type_id' => 'sometimes|required|exists:types,id',
                'status' => 'sometimes|required|in:active,inactive',
                'scheduled_at' => 'nullable|date',
                'schedule_type' => 'nullable|in:date,cron',
                'cron_expression' => 'nullable|string',
                'contacts' => 'nullable|array',
                'contacts.*' => 'exists:contacts,id',
                'contact_groups' => 'nullable|array',
                'contact_groups.*' => 'exists:contact_groups,id',
            ]);
            
            if ($validator->fails()) {
                return $this->validationErrorResponse($validator->errors()->toArray(), 'Validation error', 422);
            }
            
            $updatedCampagne = $this->campagneService->updateCampagne($campagne, $data);
            return $this->successResponse($updatedCampagne, 'Campaign updated successfully');
        } catch (\Exception $e) {
            Log::error('Error updating campaign: ' . $e->getMessage(), [
                'campaign_id' => $campagne->id,
                'exception' => $e
            ]);
            return $this->errorResponse($e->getMessage(), 422);
        }
    }


    /**
     * Display the specified campaign with optimized response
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
     * Process and send a campaign to all recipients
     *
     * @param Request $request
     * @param Campagne $campagne
     * @return \Illuminate\Http\JsonResponse
     */
    public function send(Request $request, Campagne $campagne)
    {
        try {
            // Get the campaign processor service from the container
            $processor = app(CampaignProcessorService::class);
            
            // Process the campaign
            $result = $processor->process($campagne);
            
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
}