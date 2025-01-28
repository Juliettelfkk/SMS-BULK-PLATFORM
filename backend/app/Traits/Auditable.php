<?php

namespace App\Traits;

use App\Models\ActivityLog;

trait Auditable
{
    // Boot the Auditable trait
    protected static function bootAuditable()
    {
        static::created(function ($model) {
            self::logActivity('created', $model);
        });

        //is Dirty() method checks if the model has any changes
        static::updated(function ($model) {
            if ($model->isDirty()) {
                self::logActivity('updated', $model);
            }
        });

        static::deleted(function ($model) {
            self::logActivity('deleted', $model);
        });
    }

    protected static function logActivity($action, $model)
    {
        $user = auth()->user();
        if ($user === null) {
            return;
        }

        $changes = [];
        if ($action === 'updated') {
            $changes = [
                'old' => array_intersect_key($model->getOriginal(), $model->getDirty()),
                'new' => $model->getDirty(),
            ];
        } elseif ($action === 'created') {
            $changes = [
                'old' => null,
                'new' => $model->getAttributes(),
            ];
        } elseif ($action === 'deleted') {
            $changes = [
                'old' => $model->getOriginal(),
                'new' => null,
            ];
        }

        // Create the activity log
        ActivityLog::create([
            'action' => $action,
            'user_id' => $user->id,
            'role_id' => $user->role_id,
            'entity' => get_class($model),
            'entity_id' => $model->id,
            'performed_at' => now(),
            'changes' => $changes,
        ]);
    }

    public function activities()
    {
        return $this->morphMany(ActivityLog::class, 'entity');
    }
}
