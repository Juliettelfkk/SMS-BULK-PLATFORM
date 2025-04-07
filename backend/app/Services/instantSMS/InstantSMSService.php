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
     * Send an instant SMS to a single recipient or group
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
            
            // Create the InstantSMS record
            $instantSms = InstantSMS::create([
                'message' => $data['message'],
                'status' => 'processing',
                'total_recipients' => $contacts->count(),
                'completed_recipients' => 0,
                'failed_recipients' => 0,
                'user_id' => Auth::id()
            ]);
            
            // Associate contacts and groups
            if (!empty($contactIds)) {
                $instantSms->contacts()->attach($contacts->pluck('id')->toArray());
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
            $completedCount = 0;
            $failedCount = 0;

            // Send to each contact
            foreach ($contacts as $contact) {
                try {
                    // Send the SMS
                    $result = $this->smsService->send(
                        $contact->phone_number,
                        $data['message']
                    );
                    
                    if ($result['success']) {
                        // Store the message ID for status tracking
                        $messageIds[$contact->id] = $result['message_id'];
                        
                        // Update pivot with message ID
                        $instantSms->contacts()->updateExistingPivot($contact->id, [
                            'message_id' => $result['message_id'],
                            'status' => 'sent'
                        ]);
                        
                        $completedCount++;
                    } else {
                        // Record failure
                        $instantSms->contacts()->updateExistingPivot($contact->id, [
                            'status' => 'failed',
                            'error_message' => $result['error']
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
            
            // Update the instant SMS record
            $instantSms->update([
                'completed_recipients' => $completedCount,
                'failed_recipients' => $failedCount,
                'status' => $failedCount === $contacts->count() ? 'failed' : 
                    ($completedCount === $contacts->count() ? 'completed' : 'partial'),
                'sent_at' => now()
            ]);
            
            // Commit the transaction
            DB::commit();
            
            return [
                'success' => true,
                'instant_sms' => $instantSms->fresh(['contacts', 'groups']),
                'message_ids' => $messageIds,
                'status' => [
                    'total' => $contacts->count(),
                    'sent' => $completedCount,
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
     * Update delivery statuses for an instant SMS
     *
     * @param InstantSMS $instantSms
     * @return array Status update results
     */
    public function updateDeliveryStatuses(InstantSMS $instantSms): array
    {
        try {
            // Get contacts with message IDs
            $contacts = $instantSms->contacts()
                ->wherePivotNotNull('message_id')
                ->wherePivot('status', '!=', 'delivered') // Only check non-final statuses
                ->wherePivot('status', '!=', 'failed')
                ->get();
                
            if ($contacts->isEmpty()) {
                return [
                    'success' => true,
                    'message' => 'No pending messages to check',
                    'updated' => 0
                ];
            }
            
            $updatedCount = 0;
            $deliveredCount = 0;
            $failedCount = 0;
            
            foreach ($contacts as $contact) {
                $messageId = $contact->pivot->message_id;
                
                if (!$messageId) {
                    continue;
                }
                
                // Check status
                $statusResult = $this->smsService->checkStatus($messageId);
                
                if ($statusResult['success']) {
                    $status = $statusResult['status'];
                    
                    // Only update if status has changed
                    if ($status !== $contact->pivot->status) {
                        $instantSms->contacts()->updateExistingPivot($contact->id, [
                            'status' => $status
                        ]);
                        
                        $updatedCount++;
                        
                        if ($status === 'delivered') {
                            $deliveredCount++;
                        } elseif ($status === 'failed') {
                            $failedCount++;
                        }
                    }
                }
            }
            
            // Update instantSMS record if needed
            if ($updatedCount > 0) {
                // Recalculate totals
                $allContacts = $instantSms->contacts;
                $completedTotal = $allContacts->filter(function ($contact) {
                    return $contact->pivot->status === 'delivered';
                })->count();
                
                $failedTotal = $allContacts->filter(function ($contact) {
                    return $contact->pivot->status === 'failed';
                })->count();
                
                $instantSms->update([
                    'completed_recipients' => $completedTotal,
                    'failed_recipients' => $failedTotal,
                    'status' => $failedTotal === $allContacts->count() ? 'failed' : 
                        ($completedTotal === $allContacts->count() ? 'completed' : 'partial')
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