<?php

namespace App\Services\SMS;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class SMSService
{
    protected $smsGatewayUrl;
    protected $statusCheckUrl;
    
    public function __construct()
    {
        // Get SMS gateway URLs from config (you could set these in your .env file)
        $baseUrl = rtrim(config('services.sms.gateway_url', 'https://addresses-areas-hawk-technological.trycloudflare.com'), '/');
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
    public function send(string $phoneNumber, string $message): array
    {
        try {
            // Ensure phone number is properly formatted
            $phoneNumber = $this->formatPhoneNumber($phoneNumber);
            
            // Send request to SMS gateway
            $response = Http::post($this->smsGatewayUrl, [
                'number' => $phoneNumber,
                'message' => $message
            ]);
            
            if ($response->successful()) {
                $responseData = $response->json();
                
                Log::info('SMS queued successfully', [
                    'to' => $phoneNumber,
                    'message_id' => $responseData['message_id'] ?? null,
                    'response' => $responseData
                ]);
                
                return [
                    'success' => true,
                    'message_id' => $responseData['message_id'] ?? null,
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
     * Check SMS delivery status
     *
     * @param string $messageId The message ID from the send method
     * @return array Status information
     */
    public function checkStatus(string $messageId): array
    {
        try {
            // Use cache to avoid too many status check requests
            $cacheKey = "sms_status_{$messageId}";
            
            // If we have a cached final status, return it
            if (Cache::has($cacheKey)) {
                $cachedStatus = Cache::get($cacheKey);
                
                // Only return from cache if status is final
                if (in_array($cachedStatus['status'], ['delivered', 'failed'])) {
                    return [
                        'success' => true,
                        'message_id' => $messageId,
                        'status' => $cachedStatus['status'],
                        'data' => $cachedStatus,
                        'from_cache' => true
                    ];
                }
            }
            
            // Send request to status check endpoint
            $response = Http::get("{$this->statusCheckUrl}/{$messageId}");
            
            if ($response->successful()) {
                $statusData = $response->json();
                
                // Cache the status (longer for final statuses)
                if (in_array($statusData['status'], ['delivered', 'failed'])) {
                    // Cache final statuses for a day
                    Cache::put($cacheKey, $statusData, now()->addDay());
                } else {
                    // Cache non-final statuses for a short time
                    Cache::put($cacheKey, $statusData, now()->addMinutes(1));
                }
                
                return [
                    'success' => true,
                    'message_id' => $messageId,
                    'status' => $statusData['status'],
                    'data' => $statusData
                ];
            }
            
            Log::error('Failed to check SMS status', [
                'message_id' => $messageId,
                'status' => $response->status(),
                'response' => $response->json()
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
     * @return string Properly formatted phone number
     */
    private function formatPhoneNumber(string $phoneNumber): string
    {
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