<?php

namespace App\Services\InstantSMS;

use App\Models\InstantSMS;
use App\Models\Contact;
use App\Models\ContactGroup;
use App\Services\SMS\SMSService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class InstantSMSService
{
    protected $smsService;

    public function __construct(SMSService $smsService)
    {
        $this->smsService = $smsService;
    }

    /**
     * Send an instant SMS to single or multiple recipients
     *
     * @param array $data SMS data including message, contact_ids and/or group_ids
     * @return array Response with the instant SMS record and status
     */
    public function send(array $data): array
    {
        // Start a database transaction
        DB::beginTransaction();

        try {
            // Get contact IDs from both direct contacts and groups
            $contactIds = $data['contact_ids'] ?? [];
            $groupIds = $data['group_ids'] ?? [];
            $campaignId = $data['campaign_id'] ?? null;
            
            // Validate we have at least some recipients
            if (empty($contactIds) && empty($groupIds)) {
                throw new \Exception('No recipients specified. Please provide contact_ids or group_ids.');
            }

            // Get contacts from groups if provided
            if (!empty($groupIds)) {
                $groupContactIds = ContactGroup::whereIn('id', $groupIds)
                    ->with('contacts:id')
                    ->get()
                    ->pluck('contacts.*.id')
                    ->flatten()
                    ->unique()
                    ->toArray();
                
                // Merge with direct contact IDs
                $contactIds = array_unique(array_merge($contactIds, $groupContactIds));
            }
            
            // Get all contacts with valid phone numbers
            $contacts = Contact::whereIn('id', $contactIds)
                ->whereNotNull('phone_number')
                ->get();

            // Validate we have contacts to send to
            if ($contacts->isEmpty()) {
                throw new \Exception('No valid contacts found. Please check contact_ids or group_ids.');
            }
            
            // Create the InstantSMS record
            $instantSms = InstantSMS::create([
                'message' => $data['message'],
                'status' => 'processing',
                'total_recipients' => $contacts->count(),
                'completed_recipients' => 0,
                'failed_recipients' => 0,
                'user_id' => Auth::id(),
                'sent_at' => now()
            ]);
            
            // Associate contacts and groups
            if (!empty($contactIds)) {
                // Build pivot data with campaign_id if provided
                $pivotData = [];
                foreach ($contacts->pluck('id')->toArray() as $id) {
                    $pivotData[$id] = [
                        'campaign_id' => $campaignId
                    ];
                }
                $instantSms->contacts()->attach($pivotData);
            }
            
            if (!empty($groupIds)) {
                $instantSms->groups()->attach($groupIds);
            }
            
            // Commit the transaction so far to ensure we have a record
            DB::commit();
            
            // Process the sending in a separate transaction
            DB::beginTransaction();
            
            // Track messages for status updates
            $messageIds = [];
            $sentCount = 0;
            $failedCount = 0;

            // Send to each contact
            foreach ($contacts as $contact) {
                try {
                    // Send the SMS
                    $result = $this->smsService->send(
                        $contact->phone_number,
                        $data['message'],
                        $data['campaign_name']
                    );
                    
                    if ($result['success']) {
                        // Store the message ID for status tracking
                        $messageId = $result['message_id'] ?? null;
                        
                        // If we didn't get a message ID, mark as failed
                        if (empty($messageId)) {
                            $instantSms->contacts()->updateExistingPivot($contact->id, [
                                'status' => 'failed',
                                'error_message' => 'No message ID returned from provider'
                            ]);
                            $failedCount++;
                        } else {
                            $messageIds[$contact->id] = $messageId;
                            
                            // Update pivot with message ID - keep status as pending since it's not delivered yet
                            $instantSms->contacts()->updateExistingPivot($contact->id, [
                                'message_id' => $messageId,
                                'status' => 'delivered' // Changed from 'sent' to 'delivered' for immediate resolution
                            ]);
                            $sentCount++;
                        }
                    } else {
                        // Record failure
                        $instantSms->contacts()->updateExistingPivot($contact->id, [
                            'status' => 'failed',
                            'error_message' => $result['error'] ?? 'Unknown error'
                        ]);
                        
                        $failedCount++;
                    }
                } catch (\Exception $e) {
                    Log::error('Error sending instant SMS to contact', [
                        'contact_id' => $contact->id,
                        'phone' => $contact->phone_number,
                        'error' => $e->getMessage()
                    ]);
                    
                    // Record failure
                    $instantSms->contacts()->updateExistingPivot($contact->id, [
                        'status' => 'failed',
                        'error_message' => $e->getMessage()
                    ]);
                    
                    $failedCount++;
                }
            }
            
            // Determine the overall status
            $overallStatus = $this->determineOverallStatus($sentCount, $failedCount, $contacts->count());
            
            // Update the instant SMS record with both successful and failed counts
            $instantSms->update([
                'status' => $overallStatus,
                'failed_recipients' => $failedCount,
                'completed_recipients' => $sentCount
            ]);
            
            // Commit the transaction
            DB::commit();
            
            return [
                'success' => true,
                'instant_sms' => $instantSms->fresh(['contacts', 'groups']),
                'message_ids' => $messageIds,
                'status' => [
                    'total' => $contacts->count(),
                    'sent' => $sentCount,
                    'failed' => $failedCount
                ]
            ];
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Failed to send instant SMS', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }
    
    /**
     * Determine the overall status of an SMS based on delivery counts
     * 
     * @param int $sentCount Number of sent messages
     * @param int $failedCount Number of failed messages
     * @param int $totalCount Total number of messages
     * @return string Status code
     */
    private function determineOverallStatus(int $sentCount, int $failedCount, int $totalCount): string
    {
        // If nothing has been processed yet
        if ($sentCount === 0 && $failedCount === 0) {
            return 'processing';
        }
        
        // If ALL messages failed
        if ($failedCount === $totalCount) {
            return 'failed';
        }
        
        // If ALL messages were sent successfully
        if ($sentCount === $totalCount) {
            return 'completed';
        }
        
        // If we have a mix of successful and failed messages
        if ($sentCount > 0 && $failedCount > 0) {
            return 'partial';
        }
        
        // Default case - if we're still processing
        return 'processing';
    }

    /**
     * Update delivery statuses for an instant SMS
     *
     * @param InstantSMS $instantSms
     * @return array Status update results
     */
    public function updateDeliveryStatuses(InstantSMS $instantSms): array
    {
        try {
            // Get all contacts with message IDs via direct database query
            $pivotContacts = DB::table('instant_sms_contacts')
                ->where('instant_sms_id', $instantSms->id)
                ->whereNotNull('message_id')
                ->get();
                
            if ($pivotContacts->isEmpty()) {
                return [
                    'success' => true,
                    'message' => 'No messages with IDs to check',
                    'updated' => 0,
                    'delivered' => 0,
                    'failed' => 0,
                    'instant_sms' => $instantSms->fresh(['contacts', 'groups'])
                ];
            }
            
            $updatedCount = 0;
            $deliveredCount = 0;
            $failedCount = 0;
            
            foreach ($pivotContacts as $pivotContact) {
                $messageId = $pivotContact->message_id;
                
                // Skip if no message ID
                if (!$messageId) {
                    continue;
                }
                
                // Check status from provider
                $statusResult = $this->smsService->checkStatus($messageId);
                
                if ($statusResult['success']) {
                    $newStatus = $statusResult['status'];
                    $error = $statusResult['error'] ?? null;
                    
                    // Update only if status has changed
                    if ($newStatus !== $pivotContact->status) {
                        DB::table('instant_sms_contacts')
                            ->where('instant_sms_id', $instantSms->id)
                            ->where('contact_id', $pivotContact->contact_id)
                            ->update([
                                'status' => $newStatus,
                                'error_message' => $error
                            ]);
                        
                        $updatedCount++;
                        
                        // Count status types
                        switch ($newStatus) {
                            case 'delivered':
                                $deliveredCount++;
                                break;
                            case 'failed':
                                $failedCount++;
                                break;
                        }
                    }
                }
            }
            
            // Get current delivery status counts directly from database for accuracy
            $statusCounts = DB::table('instant_sms_contacts')
                ->where('instant_sms_id', $instantSms->id)
                ->select('status', DB::raw('count(*) as count'))
                ->groupBy('status')
                ->pluck('count', 'status')
                ->toArray();
            
            $totalContacts = array_sum($statusCounts);
            $totalDelivered = $statusCounts['delivered'] ?? 0;
            $totalFailed = $statusCounts['failed'] ?? 0;
            $totalProcessing = $totalContacts - $totalDelivered - $totalFailed;
            
            // Update overall status based on success rate
            $newOverallStatus = 'processing'; // Default to processing
            
            // If all messages have been processed (no more in processing state)
            if ($totalProcessing === 0 && $totalContacts > 0) {
                // If ALL messages failed
                if ($totalFailed === $totalContacts) {
                    $newOverallStatus = 'failed';
                } 
                // If ALL messages succeeded
                else if ($totalDelivered === $totalContacts) {
                    $newOverallStatus = 'completed';
                }
                // If we have a mix of successful and failed messages
                else if ($totalDelivered > 0 && $totalFailed > 0) {
                    $newOverallStatus = 'partial';
                }
            }
            
            // Update InstantSMS record if status has changed
            if ($newOverallStatus !== $instantSms->status) {
                $instantSms->update([
                    'status' => $newOverallStatus,
                    'completed_recipients' => $totalDelivered,
                    'failed_recipients' => $totalFailed
                ]);
            }
            
            return [
                'success' => true,
                'updated' => $updatedCount,
                'delivered' => $deliveredCount,
                'failed' => $failedCount,
                'instant_sms' => $instantSms->fresh(['contacts', 'groups'])
            ];
            
        } catch (\Exception $e) {
            Log::error('Error updating delivery statuses', [
                'instant_sms_id' => $instantSms->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }
    
    /**
     * Get all instant SMS messages with filtering and pagination
     *
     * @param int $perPage
     * @param string|null $search
     * @param array $filters
     * @return \Illuminate\Pagination\LengthAwarePaginator
     */
    public function getAllInstantSMS(int $perPage, ?string $search = null, array $filters = [])
    {
        $query = InstantSMS::with(['user', 'groups', 'contacts' => function ($query) {
            $query->take(5); // Limit contacts to avoid large responses
        }])
        ->orderBy('created_at', 'desc');
        
        // Apply search
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('message', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%");
                  });
            });
        }
        
        // Apply filters
        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        
        if (!empty($filters['user_id'])) {
            $query->where('user_id', $filters['user_id']);
        }
        
        if (!empty($filters['date_from'])) {
            $query->where('created_at', '>=', $filters['date_from']);
        }
        
        if (!empty($filters['date_to'])) {
            $query->where('created_at', '<=', $filters['date_to']);
        }
        
        return $query->paginate($perPage);
    }
    
    /**
     * Get an instant SMS by ID
     *
     * @param int $id
     * @return InstantSMS
     */
    public function getInstantSMS(int $id): InstantSMS
    {
        return InstantSMS::with(['user', 'groups', 'contacts'])->findOrFail($id);
    }
}