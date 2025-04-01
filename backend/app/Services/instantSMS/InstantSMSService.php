<?php

namespace App\Services\instantSMS;

use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\InstantSMS;
use Illuminate\Support\Facades\Auth;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;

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
        return InstantSMS::with('creator', 'groups', 'groups.contacts', 'contacts')
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    /**
     * Get a specific instant SMS message by id
     *
     * @param int $id The ID of the SMS to retrieve
     * @param array $relations Relations to eager load
     * @return InstantSMS
     * @throws ModelNotFoundException
     */
    public function getInstantSMS(int $id, array $relations = ['creator', 'groups', 'groups.contacts', 'contacts'])
    {
        return InstantSMS::with($relations)->findOrFail($id);
    }

    /**
     * Create a new instant SMS
     *
     * @param array $data SMS data including message, groups, and contacts
     * @return InstantSMS
     */
    public function create(array $data)
    {
        try {
            DB::beginTransaction();

            // Calculate total recipients
            $totalRecipients = $this->calculateTotalRecipients($data);

            // Create the SMS record
            $sms = InstantSMS::create([
                'message' => $data['message'],
                'status' => 'pending',
                'total_recipients' => $totalRecipients,
                'completed_recipients' => 0,
                'failed_recipients' => 0,
                'user_id' => Auth::id(),
            ]);

            // Attach groups if provided
            if (isset($data['groups']) && !empty($data['groups'])) {
                $sms->groups()->attach($data['groups']);
            }

            // Attach contacts if provided
            if (isset($data['contacts']) && !empty($data['contacts'])) {
                $sms->contacts()->attach($data['contacts']);
            }

            DB::commit();
            return $sms->fresh(['groups', 'contacts']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Update an existing instant SMS
     *
     * @param int $id The ID of the SMS to update
     * @param array $data The data to update
     * @return InstantSMS
     * @throws \Exception
     */
    public function update(int $id, array $data)
    {
        try {
            DB::beginTransaction();

            $sms = InstantSMS::findOrFail($id);

            // Check if SMS can be updated (only pending SMS can be updated)
            if ($sms->status !== 'pending') {
                throw new \Exception('Cannot update SMS that has already been processed');
            }

            // Update message if provided
            if (isset($data['message'])) {
                $sms->message = $data['message'];
            }

            // Update groups and contacts if provided
            if (isset($data['groups']) || isset($data['contacts'])) {
                // Update groups
                if (isset($data['groups'])) {
                    $sms->groups()->sync($data['groups']);
                } else {
                    $sms->groups()->detach();
                }

                // Update contacts
                if (isset($data['contacts'])) {
                    $sms->contacts()->sync($data['contacts']);
                } else {
                    $sms->contacts()->detach();
                }

                // Recalculate total recipients
                $sms->total_recipients = $this->calculateTotalRecipients($data);
            }

            $sms->save();

            DB::commit();
            return $sms->fresh(['groups', 'contacts']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Delete an instant SMS
     *
     * @param int $id The ID of the SMS to delete
     * @return bool True if deletion was successful
     * @throws \Exception
     */
    public function delete(int $id)
    {
        try {
            DB::beginTransaction();

            $sms = InstantSMS::findOrFail($id);

            // Check if SMS can be deleted (only pending SMS can be deleted)
            if ($sms->status !== 'pending') {
                throw new \Exception('Cannot delete SMS that has already been processed');
            }

            // Detach all relationships
            $sms->groups()->detach();
            $sms->contacts()->detach();

            // Delete the record
            $result = $sms->delete();

            DB::commit();
            return $result;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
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
            'recent' => InstantSMS::with('creator')
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get()
        ];
    }
}
