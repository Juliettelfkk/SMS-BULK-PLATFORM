<?php

namespace App\Services\Contact;

use App\Models\ContactGroup;
use App\Traits\QueryFilterTrait;
use Illuminate\Support\Facades\DB;

class ContactGroupService
{
    use QueryFilterTrait;

    public function getAllGroups($perPage, $search = null, $filters = [])
    {
        $query = ContactGroup::withCount('contacts')
            ->with('creator')
            ->orderBy('created_at', 'desc');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $this->applyFilters($query, $filters);
        return $query->paginate($perPage);
    }

    public function createGroup(array $data)
    {
        try {
            DB::beginTransaction();

            $group = ContactGroup::create([
                'name' => $data['name'],
                'description' => $data['description'] ?? null,
                'created_by' => auth()->id()
            ]);

            if (!empty($data['contacts'])) {
                $group->contacts()->attach($data['contacts']);
            }

            DB::commit();
            return $group->load('contacts');
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function updateGroup(ContactGroup $group, array $data)
    {
        try {
            DB::beginTransaction();

            $group->update([
                'name' => $data['name'] ?? $group->name,
                'description' => $data['description'] ?? $group->description
            ]);

            if (isset($data['contacts'])) {
                $group->contacts()->sync($data['contacts']);
            }

            DB::commit();
            return $group->fresh(['contacts']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function deleteGroup(ContactGroup $group)
    {
        return $group->delete();
    }

    public function addContacts(ContactGroup $group, array $contactIds)
    {
        $group->contacts()->syncWithoutDetaching($contactIds);
        return $group->fresh(['contacts']);
    }

    public function removeContacts(ContactGroup $group, array $contactIds)
    {
        $group->contacts()->detach($contactIds);
        return $group->fresh(['contacts']);
    }
}
