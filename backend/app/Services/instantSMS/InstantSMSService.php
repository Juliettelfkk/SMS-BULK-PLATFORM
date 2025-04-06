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
    $contactIds = $data['contact_ids'] ?? [];
    $groupIds = $data['group_ids'] ?? [];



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

        $instantSMS->delete();
    }



    public function calculateTotalRecipients(array $data)
    {
        $totalRecipients = 0;

        // Count recipients from selected groups
        if (isset($data['groups']) && !empty($data['groups'])) {
            foreach ($data['groups'] as $groupId) {
                $contactsCount = ContactGroup::find($groupId)->contacts()->count();
                $totalRecipients += $contactsCount;
            }
        }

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
