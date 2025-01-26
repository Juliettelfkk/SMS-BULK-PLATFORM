<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ActivityLogResource;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class ActivityLogController extends Controller
{
    public function index(Request $request) : ResourceCollection
    {
        $perPage = $request->input('per_page', 10);
        $currentPage = $request->input('page', 1);
        $searchTerm = $request->input('search', null);

        // Query the activity logs with pagination
        $query = ActivityLog::with(['user', 'role'])
            ->latest();

        // If there is a search term, search the activity logs by action or entity name
        if ($searchTerm) {
            $query->where(function ($q) use ($searchTerm) {
                $q->whereHas('user', function ($q) use ($searchTerm) {
                    $q->where('name', 'like', '%' . $searchTerm . '%');
                })
                    ->orWhere('action', 'like', '%' . $searchTerm . '%')
                    ->orWhere('entity', 'like', '%' . $searchTerm . '%');
            });
        }

        // Paginate the query
        $activityLogs = $query->paginate($perPage, ['*'], 'page', $currentPage);

        // Format the results
        // $formattedActivityLogs = $activityLogs->map(function ($log) {
        //     return [
        //         'id' => $log->id,
        //         'user_name' => $log->user->name,
        //         'user_email' => $log->user->email,
        //         'role_name' => $log->role->name,
        //         'action' => $log->action,
        //         'entity' => class_basename($log->entity),
        //         'changes' => $log->changes,
        //         'performed_at' => $log->performed_at->toDateTimeString(),
        //     ];
        // });

        // Return the paginated results
        // return response()->json([
        //     'data' => $formattedActivityLogs,
        //     'pagination' => [
        //         'total' => $activityLogs->total(),
        //         'per_page' => $activityLogs->perPage(),
        //         'current_page' => $activityLogs->currentPage(),
        //         'last_page' => $activityLogs->lastPage(),
        //     ],
        // ]);

        return ActivityLogResource::collection($activityLogs)->additional([
            'pagination' => [
                'total' => $activityLogs->total(),
                'per_page' => $activityLogs->perPage(),
                'current_page' => $activityLogs->currentPage(),
                'last_page' => $activityLogs->lastPage(),
            ]
        ]);
    }



    public function show(ActivityLog $activityLog): ActivityLogResource
    {
        return new ActivityLogResource($activityLog);
    }
}
