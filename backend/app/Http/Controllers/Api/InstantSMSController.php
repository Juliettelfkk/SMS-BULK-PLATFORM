<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\InstantSMSResource;
use App\Models\InstantSMS;
use App\Services\InstantSMS\InstantSMSService;
use Illuminate\Http\Request;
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
     * Get all instant SMS messages with pagination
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
            $format = $request->input('format', null); // Get format (csv or xlsx)

            // If a format is requested, export the data
            if ($format && in_array($format, ['csv', 'xlsx'])) {
                // Call the export method from BaseExport
                return (new \App\Exports\BaseExport())->export(InstantSMS::class, $format);
            }
            $instantSMSList = $this->instantSMSService->getAllInstantSMS($perPage, $search, $filters);

            // Return a properly formatted response according to application standards
            return response()->json([
                'status' => 'success',
                'message' => 'Instant SMS list retrieved successfully',
                'data' => InstantSMSResource::collection($instantSMSList)->collection,
                'pagination' => [
                    'total' => $instantSMSList->total(),
                    'per_page' => $instantSMSList->perPage(),
                    'current_page' => $instantSMSList->currentPage(),
                    'last_page' => $instantSMSList->lastPage()
                ]
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Send an instant SMS
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function send(Request $request)
    {
        $validated = $request->validate([
            'message' => 'required|string|max:160',
            'contact_ids' => 'required_without:group_ids|array',
            'contact_ids.*' => 'exists:contacts,id',
            'group_ids' => 'required_without:contact_ids|array',
            'group_ids.*' => 'exists:contact_groups,id',
            'campaign_id' => 'nullable|exists:campagnes,id',
        ]);

        try {
            $campaignName = null;
            if (!empty($validated['campaign_id'])) {
                $campaign = \App\Models\Campagne::find($validated['campaign_id']);
                if ($campaign) {
                    $campaignName = $campaign->name;
                    $validated['campaign_name'] = $campaignName;
                }
            }
            if (!$campaignName) {
                $validated['campaign_name'] = 'campaignName';
            }
    
            $result = $this->instantSMSService->send($validated);

            if ($result['success']) {
                return response()->json([
                    'status' => 'success',
                    'message' => 'Instant SMS sent successfully',
                    'data' => [
                        'instant_sms' => new InstantSMSResource($result['instant_sms']),
                        'message_ids' => $result['message_ids'],
                        'status' => $result['status']
                    ]
                ]);
            }

            return $this->errorResponse(
                $result['error'] ?? 'Failed to send instant SMS',
                400
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get a specific instant SMS
     *
     * @param InstantSMS $instantSMS
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(InstantSMS $instantSMS)
    {
        try {
            $instantSMS = $this->instantSMSService->getInstantSMS($instantSMS->id);
            
            return response()->json([
                'status' => 'success',
                'message' => 'Instant SMS retrieved successfully',
                'data' => new InstantSMSResource($instantSMS)
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Update delivery statuses for an instant SMS
     *
     * @param InstantSMS $instantSMS
     * @return \Illuminate\Http\JsonResponse
     */
    public function updateStatus(InstantSMS $instantSMS)
    {
        try {
            $result = $this->instantSMSService->updateDeliveryStatuses($instantSMS);

            if ($result['success']) {
                return response()->json([
                    'status' => 'success',
                    'message' => 'Delivery statuses updated successfully',
                    'data' => [
                        'instant_sms' => new InstantSMSResource($result['instant_sms']),
                        'updates' => [
                            'updated' => $result['updated'],
                            'delivered' => $result['delivered'],
                            'failed' => $result['failed']
                        ]
                    ]
                ]);
            }

            return $this->errorResponse(
                $result['error'] ?? 'Failed to update delivery statuses',
                500
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
    
    /**
     * Delete an instant SMS
     *
     * @param InstantSMS $instantSMS
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(InstantSMS $instantSMS)
    {
        try {
            $instantSMS->delete();
            
            return response()->json([
                'status' => 'success',
                'message' => 'Instant SMS deleted successfully',
                'data' => null
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}
