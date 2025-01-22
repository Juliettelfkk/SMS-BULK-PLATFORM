<?php

namespace App\Traits;

use App\Models\ActivityLog;

trait Auditable

{
    // tracking changes to models. 
  //bootAuditable() is a model event listener that is called when a model is created, updated, or deleted.
    protected static function bootAuditable()
    {
        static::created(function ($model) {
            self::logActivity('created', $model);
        });

        static::updated(function ($model) {
            self::logActivity('updated', $model);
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
        ActivityLog::create([
            'action' => $action,
            'user_id' => $user?->id,
            'role_id' => $user?->role_id,
            'entity' => get_class($model),
            'entity_id' => $model->id,
            'performed_at' => now(),
            'changes' => [
                'old' => $action !== 'created' ? $model->getOriginal() : null,
                'new' => $action !== 'deleted' ? $model->getAttributes() : null,
            ],
        ]);
    }

    public function activities()
    {
        return $this->morphMany(ActivityLog::class, 'entity');
    }
}

