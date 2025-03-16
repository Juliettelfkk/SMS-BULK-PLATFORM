<?php

namespace App\Services\Campagne;

use App\Models\Campagne;
use App\Models\ContactGroup;
use App\Traits\QueryFilterTrait;
use Illuminate\Support\Facades\DB;

class CampagneService
{
    use QueryFilterTrait;

    public function getAllCampagnes($perPage, $search = null, $filters = [])
    {
        $query = Campagne::with(['template', 'contacts', 'creator' , 'type'])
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

    public function getCampagne (Campagne $campagne ){
        return $campagne->load(['template', 'contacts', 'creator', 'type']);
    }

    public function createCampagne(array $data)
    {
        try {
            DB::beginTransaction();

            $Campagne = Campagne::create([
                'name' => $data['name'],
                'description' => $data['description'] ?? null,
                'template_id' => $data['template_id'] ?? null,
                'type_id' => $data['type_id'] ?? null ,
                'status' => 'draft',
                'scheduled_at' => $data['scheduled_at'] ?? null,
                'created_by' => auth()->id()
            ]);

            // Attach contacts if provided
            if (!empty($data['contacts'])) {
                $Campagne->contacts()->attach($data['contacts']);
            }

            // Attach contact groups if provided
            if (!empty($data['contact_groups'])) {
                $contactIds = ContactGroup::whereIn('id', $data['contact_groups'])
                    ->with('contacts')
                    ->get()
                    ->pluck('contacts.*.id')
                    ->flatten()
                    ->unique();

                $Campagne->contacts()->attach($contactIds);
            }

            DB::commit();
            return $Campagne;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function updateCampagne(Campagne $Campagne, array $data)
    {
        try {
            DB::beginTransaction();

            $Campagne->update([
                'name' => $data['name'] ?? $Campagne->name,
                'description' => $data['description'] ?? $Campagne->description,
                'template_id' => $data['template_id'] ?? $Campagne->template_id,
                'type_id' => $data['type_id'] ?? $Campagne->type_id ,
                'scheduled_at' => $data['scheduled_at'] ?? $Campagne->scheduled_at,
            ]);

            if (isset($data['contacts'])) {
                $Campagne->contacts()->sync($data['contacts']);
            }

            DB::commit();
            return $Campagne->fresh(['template', 'contacts']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function toggleStatus(Campagne $campagne)
    {
        $campagne->status = $campagne->status === 'active' ? 'inactive' : 'active';
        return $campagne->save();
    }

    public function deleteCampagne(Campagne $Campagne)
    {
        return $Campagne->delete();
    }
}
