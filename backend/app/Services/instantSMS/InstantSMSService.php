<?php

namespace App\Services\instantSMS;

use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\InstantSMS;
use Illuminate\Support\Facades\Auth;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InstantSMSService
{
    /**
     * Get all instant SMS messages with pagination
     *
     * @param int $perPage Number of items per page
     * @param array $relations Relations to eager load
     * @return LengthAwarePaginator
     */
    public function getAllInstantSMS($perPage , $search = null , $filters = [])
    {
        return InstantSMS::with('user', 'groups', 'groups.contacts', 'contacts')
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }


    public function getInstantSMS(InstantSMS $instantSMS)
    {
        return $instantSMS->load(['user', 'groups', 'groups.contacts', 'contacts']);
    }


    public function create(array $data): InstantSMS
    {
        // try {
        //     DB::beginTransaction();

        //     // Calculate total recipients
        //     $totalRecipients = $this->calculateTotalRecipients($data);

        //     // Create the SMS record
        //     $sms = InstantSMS::create([
        //         'message' => $data['message'],
        //         'status' => 'pending',
        //         'total_recipients' => $totalRecipients,
        //         'completed_recipients' => 0,
        //         'failed_recipients' => 0,
        //         'user_id' => Auth::id(),
        //     ]);

        //     // Attach groups if provided
        //     if (isset($data['groups']) && !empty($data['groups'])) {
        //         $sms->groups()->attach($data['groups']);
        //     }

        //     // Attach contacts if provided
        //     if (isset($data['contacts']) && !empty($data['contacts'])) {
        //         $sms->contacts()->attach($data['contacts']);
        //     }

        //     DB::commit();
        //     return $sms->fresh(['groups', 'contacts']);
        // } catch (\Exception $e) {
        //     DB::rollBack();
        //     throw $e;
        // }
        $contactIds = $data['contact_ids'] ?? [];
        $groupIds = $data['group_ids'] ?? [];

        //check there's no mix of contacts and groups
        if(empty($contactIds) && empty($groupIds)){
            throw new ValidationException("At least one contact or group is required.");
        }
        unset($data['contact_ids'], $data['group_ids']);
        $data['user_id'] = Auth::id();
        $instantSMS = InstantSMS::create($data);
        //attach contacts if present
        if(!empty($contactIds)){
            $instantSMS->contacts()->attach($contactIds);
        }
        //attach groups if present
        if(!empty($groupIds)){
            $instantSMS->groups()->attach($groupIds);
        }
        return $instantSMS->load('contacts', 'groups', 'user');
    }

    public function update(InstantSMS $instantSMS, array $data): InstantSMS
    {
        // try {
        //     DB::beginTransaction();

        //     $sms = InstantSMS::findOrFail($id);

        //     // Check if SMS can be updated (only pending SMS can be updated)
        //     if ($sms->status !== 'pending') {
        //         throw new \Exception('Cannot update SMS that has already been processed');
        //     }

        //     // Update message if provided
        //     if (isset($data['message'])) {
        //         $sms->message = $data['message'];
        //     }

        //     // Update groups and contacts if provided
        //     if (isset($data['groups']) || isset($data['contacts'])) {
        //         // Update groups
        //         if (isset($data['groups'])) {
        //             $sms->groups()->sync($data['groups']);
        //         } else {
        //             $sms->groups()->detach();
        //         }

        //         // Update contacts
        //         if (isset($data['contacts'])) {
        //             $sms->contacts()->sync($data['contacts']);
        //         } else {
        //             $sms->contacts()->detach();
        //         }

        //         // Recalculate total recipients
        //         $sms->total_recipients = $this->calculateTotalRecipients($data);
        //     }

        //     $sms->save();

        //     DB::commit();
        //     return $sms->fresh(['groups', 'contacts']);
        // } catch (\Exception $e) {
        //     DB::rollBack();
        //     throw $e;
        // }

        $contactIds = $data['contact_ids'] ?? [];
        $groupIds = $data['group_ids'] ?? [];

        //ensure there is no mix of contacts and groups
        if(empty($contactIds) && empty($groupIds)){
            throw new ValidationException("At least one contact or group is required.");
        }
        unset($data['contact_ids'], $data['group_ids']);
        $instantSMS->update($data);

        //Sync contacts if present
        if(!empty($contactIds)){
            $instantSMS->contacts()->sync($contactIds);
        }

        //Sync groups if present
        if(!empty($groupIds)){
            $instantSMS->groups()->sync($groupIds);
        }

    return $instantSMS->load('contacts', 'groups', 'user');
    }


    public function delete(InstantSMS $instantSMS): void
    {
        // try {
        //     DB::beginTransaction();

        //     $sms = InstantSMS::findOrFail($id);

        //     // Check if SMS can be deleted (only pending SMS can be deleted)
        //     if ($sms->status !== 'pending') {
        //         throw new \Exception('Cannot delete SMS that has already been processed');
        //     }

        //     // Detach all relationships
        //     $sms->groups()->detach();
        //     $sms->contacts()->detach();

        //     // Delete the record
        //     $result = $sms->delete();

        //     DB::commit();
        //     return $result;
        // } catch (\Exception $e) {
        //     DB::rollBack();
        //     throw $e;
        // }
        $instantSMS->delete();
    }

    /**
     * Calculate the total number of recipients for an SMS
     *
     * @param array $data Data containing groups and contacts
     * @return int Total number of recipients
     */
    private function calculateTotalRecipients(array $data)
    {
        $totalRecipients = 0;

        // Count recipients from selected groups
        if (isset($data['groups']) && !empty($data['groups'])) {
            foreach ($data['groups'] as $groupId) {
                $contactsCount = ContactGroup::find($groupId)->contacts()->count();
                $totalRecipients += $contactsCount;
            }
        }

        // Add individually selected contacts
        if (isset($data['contacts']) && !empty($data['contacts'])) {
            $totalRecipients += count($data['contacts']);
        }

        return $totalRecipients;
    }

    /**
     * Get SMS statistics for dashboard
     *
     * @return array
     */
    public function getStats()
    {
        return [
            'total' => InstantSMS::count(),
            'pending' => InstantSMS::where('status', 'pending')->count(),
            'completed' => InstantSMS::where('status', 'completed')->count(),
            'failed' => InstantSMS::where('status', 'failed')->count(),
            'partial' => InstantSMS::where('status', 'partial')->count(),
            'recent' => InstantSMS::with('user')
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get()
        ];
    }
}
