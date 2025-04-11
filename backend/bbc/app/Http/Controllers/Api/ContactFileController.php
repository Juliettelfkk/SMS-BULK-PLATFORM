<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Campagne\CampagneService;
use App\Models\Campagne;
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

    // ... other methods remain the same

    /**
     * Upload contact files to a campaign
     */
    public function uploadContacts(Request $request, Campagne $campagne)
    {
        $validator = Validator::make($request->all(), [
            'files' => 'required|array',
            'files.*' => 'file|mimes:csv,xlsx,xls|max:10240',
            'groups' => 'nullable|array',
            'groups.*' => 'exists:contact_groups,id'
        ]);

        if ($validator->fails()) {
            return $this->validationErrorResponse($validator->errors(), 'Validation error', 422);
        }

        try {
            $campagne = $this->campagneService->updateCampagne($campagne, [
                'contact_files' => $request->file('files'),
                'groups' => $request->input('groups', [])
            ]);
            
            return $this->successResponse($campagne, 'Contact files uploaded and processed successfully');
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