<?php

namespace App\Services\instantSMS;

use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\InstantSMS;
use Illuminate\Support\Facades\Auth;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class InstantSMSService
{
    /**
     * Get all instant SMS messages with pagination and optional filtering
     */
    public function getAllInstantSMS(int $perPage, ?string $search = null, array $filters = []): LengthAwarePaginator
    {
        $query = InstantSMS::with(['user', 'groups.contacts', 'contacts'])
            ->orderBy('created_at', 'desc');

        if ($search) {
            $query->where('message', 'like', "%{$search}%");
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->paginate($perPage);
    }

    /**
     * Get a specific Instant SMS with relations loaded
     */
    public function getInstantSMS(InstantSMS $instantSMS): InstantSMS
    {
        return $instantSMS->load(['user', 'groups.contacts', 'contacts']);
    }

    /**
     * Create a new Instant SMS
     */
    public function create(array $data): InstantSMS
    {
        $contactIds = $data['contact_ids'] ?? [];
        $groupIds = $data['group_ids'] ?? [];

        unset($data['contact_ids'], $data['group_ids']);

        $data['user_id'] = Auth::id();
        $instantSMS = InstantSMS::create($data);

        if (!empty($contactIds)) {
            $instantSMS->contacts()->attach($contactIds);
        }

        if (!empty($groupIds)) {
            $instantSMS->groups()->attach($groupIds);
        }

        $uniqueContactIds = $this->getUniqueContactIds($contactIds, $groupIds);
        $instantSMS->update(['total_recipients' => $uniqueContactIds->count()]);

        // \Log::info('Instant SMS created', ['id' => $instantSMS->id]);

        return $instantSMS->load('contacts', 'groups', 'user');
    }

    /**
     * Update an existing Instant SMS
     */
    public function update(InstantSMS $instantSMS, array $data): InstantSMS
    {
        $contactIds = $data['contact_ids'] ?? [];
        $groupIds = $data['group_ids'] ?? [];

        unset($data['contact_ids'], $data['group_ids']);
        $instantSMS->update($data);

        if (!empty($contactIds)) {
            $instantSMS->contacts()->sync($contactIds);
        }

        if (!empty($groupIds)) {
            $instantSMS->groups()->sync($groupIds);
        }

        $uniqueContactIds = $this->getUniqueContactIds($contactIds, $groupIds);
        $instantSMS->update(['total_recipients' => $uniqueContactIds->count()]);

        // \Log::info('Instant SMS updated', ['id' => $instantSMS->id]);

        return $instantSMS->load('contacts', 'groups', 'user');
    }

    /**
     * Delete an Instant SMS
     */
    public function delete(InstantSMS $instantSMS): void
    {
        $instantSMS->delete();
    }

    /**
     * Calculate total recipients (optimized)
     */
    public function calculateTotalRecipients(array $data): int
    {
        $groupContactsCount = 0;

        if (!empty($data['group_ids'])) {
            $groupContactsCount = ContactGroup::withCount('contacts')
                ->whereIn('id', $data['group_ids'])
                ->get()
                ->sum('contacts_count');
        }

        $individualContactsCount = count($data['contact_ids'] ?? []);

        return $groupContactsCount + $individualContactsCount;
    }

    /**
     * Get basic statistics about Instant SMS entries
     */
    public function getStats(): array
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

    /**
     * Internal helper to get all unique contact IDs from direct contacts and groups
     */
    private function getUniqueContactIds(array $contactIds, array $groupIds): Collection
    {
        $allContactIds = collect($contactIds);

        if (!empty($groupIds)) {
            $groupContacts = ContactGroup::whereIn('id', $groupIds)
                ->with('contacts:id')
                ->get()
                ->flatMap(fn($group) => $group->contacts->pluck('id'));

            $allContactIds = $allContactIds->merge($groupContacts);
        }

        return $allContactIds->unique();
    }






}
