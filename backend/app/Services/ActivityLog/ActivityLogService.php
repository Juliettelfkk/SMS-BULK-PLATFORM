<?php

namespace App\Services\ActivityLog;

use App\Models\ActivityLog;
use App\Traits\QueryFilterTrait;

class ActivityLogService
{
    use QueryFilterTrait;

    public function getAllActivityLogs($perPage, $search = null, $filters = [])
    {
        $query = ActivityLog::with(['user', 'role'])->orderBy('performed_at', 'desc');
        $this->applyActivityLogSearch($query, $search);
        $this->applyFilters($query, $filters);
        return $query->paginate($perPage);
    }


    public function getActivityLogById(ActivityLog $activityLog): ActivityLog
    {
        return $activityLog;
    }
}
