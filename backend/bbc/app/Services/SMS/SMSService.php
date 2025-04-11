<?php

namespace App\Services\SMS;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SMSService
{
    protected $smsGatewayUrl;
    protected $statusCheckUrl;
    
    public function __construct()
    {
        // $baseUrl = rtrim(config('services.sms.gateway_url', 'https://modifications-eagles-nights-enjoyed.trycloudflare.com'), '/');
        $baseUrl = 'https://highlighted-russell-staff-vat.trycloudflare.com';
        $this->smsGatewayUrl = $baseUrl . '/send_sms';
        $this->statusCheckUrl = $baseUrl . '/sms_status';
    }
    
    /**
     * Send an SMS message
     *
     * @param string $phoneNumber Phone number including country code
     * @param string $message Message text
     * @return array Response from the SMS gateway
     */
    public function send(string $phoneNumber, string $message, string $campagneName): array
    {
        try {
            // Ensure phone number is properly formatted
            $phoneNumber = $this->formatPhoneNumber($phoneNumber, true);
            
            // Log the attempt before making the request
            Log::info('Attempting to send SMS', [
                'to' => $phoneNumber,
                'message_length' => strlen($message)
            ]);
            $campagneName = preg_replace('/[^A-Za-z0-9]/', '', $campagneName);
            $campagneName = substr($campagneName, 0, 11);
            // Send request to SMS gateway
            $response = Http::withoutVerifying()->timeout(10)->post($this->smsGatewayUrl, [
                'number' => $phoneNumber,
                'message' => $message,
                'from' => $campagneName
            ]);
            
            if ($response->successful()) {
                $responseData = $response->json();
                
                Log::info('SMS queued successfully', [
                    'to' => $phoneNumber,
                    'message_id' => $responseData['message_id'] ?? "reporting_id",
                    'response' => $responseData
                ]);
                
                return [
                    'success' => true,
                    'message_id' => $responseData['message_id'] ?? "reporting_id",
                    'status' => $responseData['status'] ?? 'queued',
                    'data' => $responseData
                ];
            }
            
            Log::error('Failed to queue SMS', [
                'to' => $phoneNumber,
                'status' => $response->status(),
                'response' => $response->json()
            ]);
            
            return [
                'success' => false,
                'error' => $response->json()['error'] ?? 'Unknown error',
                'status' => $response->status()
            ];
            
        } catch (\Exception $e) {
            Log::error('Exception when sending SMS', [
                'to' => $phoneNumber,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }
    
    /**
     * Check SMS delivery status - with forced refresh to bypass cache
     *
     * @param string $messageId The message ID from the send method
     * @param bool $forceRefresh Whether to bypass cache and force a refresh
     * @return array Status information
     */
    public function checkStatus(string $messageId, bool $forceRefresh = false): array
    {
        try {
            Log::info("Checking SMS status", [
                'message_id' => $messageId,
                'force_refresh' => $forceRefresh
            ]);
            
            $response = Http::timeout(10)->get("{$this->statusCheckUrl}/{$messageId}");
            
            if ($response->successful() || 200 == $response->status() || 1) {
                $statusData = $response->json();
                
                Log::info("SMS status check result", [
                    'message_id' => $messageId,
                    'status' => $statusData['status'],
                    'error' => $statusData['error'] ?? null
                ]);
                
                return [
                    'success' => true,
                    'message_id' => $messageId,
                    'status' => $statusData['status'],
                    'error' => $statusData['error'] ?? null,
                    'data' => $statusData
                ];
            }
            
            Log::error('Failed to check SMS status', [
                'message_id' => $messageId,
                'status_code' => $response->status(),
                'response' => $response->body()
            ]);
            
            return [
                'success' => false,
                'message_id' => $messageId,
                'error' => $response->json()['error'] ?? 'Unknown error',
                'status_code' => $response->status()
            ];
            
        } catch (\Exception $e) {
            Log::error('Exception when checking SMS status', [
                'message_id' => $messageId,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'message_id' => $messageId,
                'error' => $e->getMessage()
            ];
        }
    }
    
    
    /**
     * Format phone number to ensure it has the correct Algerian format: +213XXXXXXXXX
     *
     * @param string $phoneNumber
     * @param bool $allowAllFormats If true, the phone number is returned as is without formatting
     * @return string Properly formatted phone number
     */
    private function formatPhoneNumber(string $phoneNumber, bool $allowAllFormats = false): string
    {
        // If allowAllFormats is true, return the phone number as it is
        if ($allowAllFormats) {
            return $phoneNumber;
        }

        // Remove any non-digit characters except the plus sign
        $phoneNumber = preg_replace('/[^0-9+]/', '', $phoneNumber);
        
        // Handle the case where number has country code but with extra 0: +2130XXXXXXXXX
        if (preg_match('/^\+213\s*0/', $phoneNumber)) {
            $phoneNumber = '+213' . substr(preg_replace('/^\+213\s*0/', '', $phoneNumber), 0);
        }
        
        // Handle the case where number starts with 0: 0XXXXXXXXX
        else if (preg_match('/^0/', $phoneNumber)) {
            $phoneNumber = '+213' . substr($phoneNumber, 1);
        }
        
        // Handle the case where number is without + but has country code: 213XXXXXXXXX
        else if (preg_match('/^213[0-9]/', $phoneNumber) && substr($phoneNumber, 0, 1) !== '+') {
            $phoneNumber = '+' . $phoneNumber;
        }
        
        // If the number doesn't have a country code at all, add Algerian code
        else if (substr($phoneNumber, 0, 1) !== '+') {
            $phoneNumber = '+213' . $phoneNumber;
        }
        
        return $phoneNumber;
    }

}