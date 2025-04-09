<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ActivityLogResource;
use App\Services\ActivityLog\ActivityLogService;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class ActivityLogController extends Controller
{
    protected $activityLogService;

    public function __construct(ActivityLogService $activityLogService)
    {
        $this->activityLogService = $activityLogService;
    }
    public function index(Request $request) : ResourceCollection
    {
        $perPage = $request->input('per_page', 10);
        $searchTerm = $request->input('search', null);
        $filters = $request->input('filters', []);
        $format = $request->input('format', null); // Get format (csv or xlsx)

        // If a format is requested, export the data
        if ($format && in_array($format, ['csv', 'xlsx'])) {
            // Call the export method from BaseExport
            return (new \App\Exports\BaseExport())->export(User::class, $format);
        }
        $activityLogs = $this->activityLogService->getAllActivityLogs($perPage, $searchTerm, $filters);



        // // If there is a search term, search the activity logs by action or entity name
        // if ($searchTerm) {
        //     $query->where(function ($q) use ($searchTerm) {
        //         $q->whereHas('user', function ($q) use ($searchTerm) {
        //             $q->where('name', 'like', '%' . $searchTerm . '%');
        //         })
        //             ->orWhere('action', 'like', '%' . $searchTerm . '%')
        //             ->orWhere('entity', 'like', '%' . $searchTerm . '%');
        //     });
        // }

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
        $activityLog = $this->activityLogService->getActivityLogById($activityLog);
        return new ActivityLogResource($activityLog);
    }
}
