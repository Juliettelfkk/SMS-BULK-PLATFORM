<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\SMS\SMSService;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;

class SMSController extends Controller
{
    use ApiResponse;

    protected $smsService;

    public function __construct(SMSService $smsService)
    {
        $this->smsService = $smsService;
    }

    /**
     * Send an SMS message
     *
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function send(Request $request)
    {
        $validated = $request->validate([
            'recipient' => 'required|string',
            'message' => 'required|string|max:160',
        ]);

        $result = $this->smsService->send(
            $validated['recipient'],
            $validated['message']
        );

        if ($result['success']) {
            return $this->successResponse(
                [
                    'message_id' => $result['message_id'],
                    'status' => $result['status'],
                    'data' => $result['data']
                ],
                'SMS queued successfully'
            );
        }

        return $this->errorResponse(
            $result['error'],
            $result['status'] ?? 500
        );
    }
    
    /**
     * Check the status of an SMS message
     *
     * @param Request $request
     * @param string $messageId
     * @return \Illuminate\Http\JsonResponse
     */
    public function checkStatus(Request $request, string $messageId)
    {
        $result = $this->smsService->checkStatus($messageId);
        
        if ($result['success']) {
            return $this->successResponse(
                [
                    'message_id' => $result['message_id'],
                    'status' => $result['status'],
                    'data' => $result['data']
                ],
                'SMS status retrieved successfully'
            );
        }
        
        return $this->errorResponse(
            $result['error'],
            $result['status_code'] ?? 500
        );
    }
}