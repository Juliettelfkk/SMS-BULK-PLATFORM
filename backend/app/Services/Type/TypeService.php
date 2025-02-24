<?php

namespace App\Services\Type;

use App\Models\Type;
use App\Traits\QueryFilterTrait;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class TypeService
{
    use QueryFilterTrait;

    public function getAllTypes($perPage, ?string $search = null, array $filters = [])
    {
        $query = Type::with('campagnes')->latest();

        // Apply search and filters
        $this->applyTypeSearchorFilters($query, $search, $filters);

        return $query->paginate($perPage);
    }


    public function buildBaseQuery(?string $search = null, array $filters = []): Builder
    {
        $query = Type::with('campagnes')->latest();
        $this->applyTypeSearchorFilters($query, $search, $filters);
        return $query;
    }

    public function storeType(array $data): Type
    {
        return Type::create($data);
    }

    public function updateType(Type $type, array $data): Type
    {
        $type->update($data);
        return $type->fresh();
    }

    public function deleteType(Type $type): bool
    {
        return $type->delete();
    }
}
