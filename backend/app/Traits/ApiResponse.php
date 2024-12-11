<?php

namespace App\Traits;

use Illuminate\Http\JsonResponse;

trait ApiResponse
{
    /**
     * Success Response
     */
    protected function successResponse($data, string $message = null, int $code = 200): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => $message,
            'data' => $data
        ], $code);
    }

    /**
     * Error Response
     */
    protected function errorResponse(string $message, int $code = 400): JsonResponse
    {
        return response()->json([
            'status' => 'error',
            'message' => $message,
        ], $code);
    }

    /**
     * Response with pagination
     */
    // protected function paginationResponse($items, string $message = null): JsonResponse
    // {
    //     return response()->json([
    //         'status' => 'success',
    //         'message' => $message,
    //         'data' => $items->items(),
    //         'pagination' => [
    //             'total' => $items->total(),
    //             'per_page' => $items->perPage(),
    //             'current_page' => $items->currentPage(),
    //             'last_page' => $items->lastPage()
    //         ]
    //     ]);
    // }
}