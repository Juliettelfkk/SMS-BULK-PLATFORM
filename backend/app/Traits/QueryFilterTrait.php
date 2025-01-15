<?php
namespace App\Traits;
use Illuminate\Database\Eloquent\Builder;

trait QueryFilterTrait
{
    /**
     * Apply filters to the query builder
     *
     * @param Builder $query
     * @param array $filters
     * @return Builder
     */
    protected function applyFilters(Builder $query, array $filters): Builder
    {
        foreach ($filters as $filter) {
            if (!isset($filter['column']) || !isset($filter['operator']) || !isset($filter['value'])) {
                continue;
            }

            // Special handling for users_count
            if ($filter['column'] === 'users_count') {
                $this->applyUsersCountFilter($query, $filter);
                continue;
            }

            // Check if filtering on relationship
            if (str_contains($filter['column'], '.')) {
                $this->applyRelationshipFilter($query, $filter);
                continue;
            }

            $this->applyDirectFilter($query, $filter);
        }
        return $query;
    }

    /**
     * Apply filter for users_count
     *
     * @param Builder $query
     * @param array $filter
     * @return void
     */
    protected function applyUsersCountFilter(Builder $query, array $filter): void
    {
        $operator = strtolower($filter['operator']);
        $value = $filter['value'];

        switch ($operator) {
            case 'equals':
            case '=':
                $query->has('users', '=', $value);
                break;
            
            case 'greater_than':
            case '>':
                $query->has('users', '>', $value);
                break;
                
            case 'greater_than_or_equal':
            case '>=':
                $query->has('users', '>=', $value);
                break;
                
            case 'less_than':
            case '<':
                $query->has('users', '<', $value);
                break;
                
            case 'less_than_or_equal':
            case '<=':
                $query->has('users', '<=', $value);
                break;
                
            case 'between':
                if (isset($filter['endValue'])) {
                    $query->has('users', '>=', $value)
                          ->has('users', '<=', $filter['endValue']);
                }
                break;
        }
    }

    /**
     * Apply filter directly on the model's columns
     *
     * @param Builder $query
     * @param array $filter
     * @return void
     */
    protected function applyDirectFilter(Builder $query, array $filter): void
    {
        $column = $filter['column'];
        $operator = strtolower($filter['operator']);
        $value = $filter['value'];

        switch ($operator) {
            // Range operators
            case 'between':
                if (isset($filter['endValue'])) {
                    $query->whereBetween($column, [$value, $filter['endValue']]);
                }
                break;
                
            case 'not_between':
                if (isset($filter['endValue'])) {
                    $query->whereNotBetween($column, [$value, $filter['endValue']]);
                }
                break;

            // Comparison operators    
            case 'equals':
            case '=':
                $query->where($column, '=', $value);
                break;
                
            case 'not_equals':
            case '!=':
                $query->where($column, '!=', $value);
                break;
                
            case 'greater_than':
            case '>':
                $query->where($column, '>', $value);
                break;
                
            case 'greater_than_or_equal':
            case '>=':
                $query->where($column, '>=', $value);
                break;
                
            case 'less_than':
            case '<':
                $query->where($column, '<', $value);
                break;
                
            case 'less_than_or_equal':
            case '<=':
                $query->where($column, '<=', $value);
                break;

            // Text operators
            case 'contains':
                $query->whereRaw("LOWER({$column}::text) LIKE ?", ['%' . strtolower($value) . '%']);
                break;
                
            case 'not_contains':
                $query->whereRaw("LOWER({$column}::text) NOT LIKE ?", ['%' . strtolower($value) . '%']);
                break;
                
            case 'starts_with':
                $query->whereRaw("LOWER({$column}::text) LIKE ?", [strtolower($value) . '%']);
                break;
                
            case 'ends_with':
                $query->whereRaw("LOWER({$column}::text) LIKE ?", ['%' . strtolower($value)]);
                break;

            // Null operators
            case 'is_null':
                $query->whereNull($column);
                break;
                
            case 'is_not_null':
                $query->whereNotNull($column);
                break;

            // List operators    
            case 'in':
                if (is_array($value)) {
                    $query->whereIn($column, $value);
                }
                break;
                
            case 'not_in':
                if (is_array($value)) {
                    $query->whereNotIn($column, $value);
                }
                break;

            // Date operators    
            case 'date_equals':
                $query->whereDate($column, '=', $value);
                break;
                
            case 'date_before':
                $query->whereDate($column, '<', $value);
                break;
                
            case 'date_after':
                $query->whereDate($column, '>', $value);
                break;
                
            case 'date_between':
                if (isset($filter['endValue'])) {
                    $query->whereBetween($column, [$value, $filter['endValue']]);
                }
                break;

            // JSON operators
            case 'json_contains':
                $query->whereJsonContains($column, $value);
                break;
                
            case 'json_length':
                $query->whereJsonLength($column, '=', $value);
                break;
        }
    }

    /**
     * Apply filter for relationship columns
     *
     * @param Builder $query
     * @param array $filter
     * @return void
     */
    protected function applyRelationshipFilter(Builder $query, array $filter): void
    {
        [$relationName, $columnName] = explode('.', $filter['column']);
        $operator = strtolower($filter['operator']);
        $value = $filter['value'];

        $query->whereHas($relationName, function ($subQuery) use ($columnName, $operator, $value, $filter) {
            switch ($operator) {
                case 'contains':
                    $subQuery->whereRaw("LOWER({$columnName}::text) LIKE ?", ['%' . strtolower($value) . '%']);
                    break;

                case 'not_contains':
                    $subQuery->whereRaw("LOWER({$columnName}::text) NOT LIKE ?", ['%' . strtolower($value) . '%']);
                    break;

                case 'equals':
                case '=':
                    $subQuery->where($columnName, '=', $value);
                    break;

                case 'not_equals':
                case '!=':
                    $subQuery->where($columnName, '!=', $value);
                    break;

                case 'in':
                    if (is_array($value)) {
                        $subQuery->whereIn($columnName, $value);
                    }
                    break;

                case 'not_in':
                    if (is_array($value)) {
                        $subQuery->whereNotIn($columnName, $value);
                    }
                    break;

                case 'starts_with':
                    $subQuery->whereRaw("LOWER({$columnName}::text) LIKE ?", [strtolower($value) . '%']);
                    break;

                case 'ends_with':
                    $subQuery->whereRaw("LOWER({$columnName}::text) LIKE ?", ['%' . strtolower($value)]);
                    break;

                case 'between':
                    if (isset($filter['endValue'])) {
                        $subQuery->whereBetween($columnName, [$value, $filter['endValue']]);
                    }
                    break;

                case 'not_between':
                    if (isset($filter['endValue'])) {
                        $subQuery->whereNotBetween($columnName, [$value, $filter['endValue']]);
                    }
                    break;

                case 'greater_than':
                case '>':
                    $subQuery->where($columnName, '>', $value);
                    break;

                case 'greater_than_or_equal':
                case '>=':
                    $subQuery->where($columnName, '>=', $value);
                    break;

                case 'less_than':
                case '<':
                    $subQuery->where($columnName, '<', $value);
                    break;

                case 'less_than_or_equal':
                case '<=':
                    $subQuery->where($columnName, '<=', $value);
                    break;

                case 'is_null':
                    $subQuery->whereNull($columnName);
                    break;

                case 'is_not_null':
                    $subQuery->whereNotNull($columnName);
                    break;
            }
        });
    }

    /**
     * Apply search or filters based on conditions
     *
     * @param Builder $query
     * @param string|null $searchTerm
     * @param array $filters
     * @return Builder
     */
    protected function applySearchOrFilters(Builder $query, ?string $searchTerm, array $filters): Builder
    {
        if ($searchTerm) {
            $searchTerm = strtolower($searchTerm);
            $query->where(function ($query) use ($searchTerm) {
                $query->whereRaw("LOWER(users.name::text) LIKE ?", ['%' . $searchTerm . '%'])
                    ->orWhereRaw("LOWER(users.email::text) LIKE ?", ['%' . $searchTerm . '%'])
                    ->orWhereHas('role', function ($query) use ($searchTerm) {
                        $query->whereRaw("LOWER(name::text) LIKE ?", ['%' . $searchTerm . '%']);
                    });
            });
        } else {
            $this->applyFilters($query, $filters);
        }
        return $query;
    }


    /**
     * Apply role-specific search or filters
     *
     * @param Builder $query
     * @param string|null $searchTerm
     * @param array $filters
     * @return Builder
     */
    protected function applyRoleSearchOrFilters(Builder $query, ?string $searchTerm, array $filters): Builder
{
   // Start with a clean query
   $baseQuery = clone $query;

   // Apply text search if provided
   if ($searchTerm) {
       $searchTerm = strtolower($searchTerm);
       $query->where(function ($query) use ($searchTerm) {
           $query->whereRaw("LOWER(roles.name::text) LIKE ?", ['%' . $searchTerm . '%'])
               ->orWhereRaw("LOWER(roles.description::text) LIKE ?", ['%' . $searchTerm . '%'])
               ->orWhereHas('permissions', function ($query) use ($searchTerm) {
                   $query->whereRaw("LOWER(permissions.name::text) LIKE ?", ['%' . $searchTerm . '%']);
               });
       });
   }

   // Apply additional filters
   if (!empty($filters)) {
       foreach ($filters as $filter) {
           if ($filter['column'] === 'users_count') {
               // Convert 'contains' to 'equals' for users_count
               if ($filter['operator'] === 'contains') {
                   $filter['operator'] = 'equals';
               }
               $this->applyUsersCountFilter($query, $filter);
           } else if ($filter['column'] === 'permissions') {
               // Handle permissions search
               $value = strtolower($filter['value']);
               $query->whereHas('permissions', function ($query) use ($value) {
                   $query->whereRaw("LOWER(permissions.name::text) LIKE ?", ['%' . $value . '%'])
                         ->orWhereRaw("LOWER(permissions.description::text) LIKE ?", ['%' . $value . '%']);
               });
           } else {
               // Other filters
               if (str_contains($filter['column'], '.')) {
                   $this->applyRelationshipFilter($query, $filter);
               } else {
                   $this->applyDirectFilter($query, $filter);
               }
           }
       }
   }

   return $query;
}
}