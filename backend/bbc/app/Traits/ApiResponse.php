<?php

namespace App\Traits;

use Illuminate\Http\JsonResponse;

trait ApiResponse
{
    protected function successResponse($data, string $message = null, int $code = 200): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => $message,
            'data' => $data
        ], $code, [], JSON_UNESCAPED_UNICODE);
    }

    protected function errorResponse(string $message, int $code = 400): JsonResponse
    {
        return response()->json([
            'status' => 'error',
            'message' => $message,
        ], $code, [], JSON_UNESCAPED_UNICODE);
    }

    protected function validationErrorResponse(array $errors, string $message = null, int $code = 422): JsonResponse
    {
        return response()->json([
            'status' => 'error',
            'message' => $message,
            'errors' => $errors
        ], $code, [], JSON_UNESCAPED_UNICODE);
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