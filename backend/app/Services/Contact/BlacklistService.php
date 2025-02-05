<?php

namespace App\Services\Contact;

use App\Models\Blacklist;
use App\Models\Contact;
use App\Traits\QueryFilterTrait;
use Illuminate\Support\Facades\DB;

class BlacklistService
{
    use QueryFilterTrait;

    public function getAllBlacklists($perPage, $search = null, $filters = [])
    {
        $query = Blacklist::with(['contact', 'campagne'])
            ->orderBy('created_at', 'desc');

        if ($search) {
            $query->whereHas('contact', function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('phone_number', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $this->applyFilters($query, $filters);
        return $query->paginate($perPage);
    }

    public function addToBlacklist(array $data)
    {
        try {
            DB::beginTransaction();

            $blacklist = Blacklist::create([
                'contact_id' => $data['contact_id'],
                'campagne_id' => $data['campagne_id'] ?? null,
                'reason' => $data['reason'],
                'block_all_campaigns' => $data['block_all_campaigns'] ?? false
            ]);

            DB::commit();
            return $blacklist->load(['contact', 'campagne']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function removeFromBlacklist(Contact $contact)
    {
        return $contact->blacklists()->delete();
    }
}