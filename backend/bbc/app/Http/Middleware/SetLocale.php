<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SetLocale
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Illuminate\Http\Response|\Illuminate\Http\RedirectResponse)  $next
     * @return \Illuminate\Http\Response|\Illuminate\Http\RedirectResponse
     */
    public function handle($request, Closure $next)
    {
        $locale = $request->cookie('language');
        if ($locale && in_array($locale, config('app.available_locales'))) {
            app()->setLocale($locale);
        }
        // Ensure multi-byte characters are properly handled
        ini_set('mb_alingen', 'utf-8');
        return $next($request);
    }
}
