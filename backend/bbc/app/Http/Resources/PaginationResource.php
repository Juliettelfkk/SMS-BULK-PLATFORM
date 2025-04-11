<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Pagination\LengthAwarePaginator;

class PaginationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {
        $customKeys = collect($this->resource)
            ->except(['data', 'pagination']) // Exclude default keys to avoid conflicts
            ->toArray();

        // If the resource is a LengthAwarePaginator, format pagination
        if ($this->resource instanceof LengthAwarePaginator) {
            return array_merge([
                'status' => 'success',
                'message' => $this->message ?? 'Data retrieved successfully',
                'data' => $this->resource->items(),
                'pagination' => [
                    'total' => $this->resource->total(),
                    'per_page' => $this->resource->perPage(),
                    'current_page' => $this->resource->currentPage(),
                    'last_page' => $this->resource->lastPage()
                ]
            ], $customKeys); // Merge custom keys into the response
        }

        // If it's a custom array, handle it differently
        return array_merge([
            'status' => 'success',
            'message' => $this->message ?? 'Data retrieved successfully',
            'data' => $this->resource['data'] ?? $this->resource,
            'pagination' => $this->resource['pagination'] ?? null
        ], $customKeys); // Merge custom keys into the response
    }
}
