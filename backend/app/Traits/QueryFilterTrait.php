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
}