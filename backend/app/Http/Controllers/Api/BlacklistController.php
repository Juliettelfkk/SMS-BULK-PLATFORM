<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaginationResource;
use App\Models\Blacklist;
use App\Models\Contact;
use App\Services\Contact\BlacklistService;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;

class BlacklistController extends Controller
{
    use ApiResponse;

    protected $blacklistService;

    public function __construct(BlacklistService $blacklistService)
    {
        $this->blacklistService = $blacklistService;
    }

    public function index(Request $request)
    {
        try {
            $perPage = $request->input('per_page', 10);
            $search = $request->input('search');
            $filters = $request->input('filters', []);

            $blacklists = $this->blacklistService->getAllBlacklists($perPage, $search, $filters);
            return new PaginationResource($blacklists);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'contact_id' => 'required|exists:contacts,id',
            'campagne_id' => 'nullable|exists:campagnes,id',
            'reason' => 'required|string',
            'block_all_campaigns' => 'boolean'
        ]);

        try {
            $blacklist = $this->blacklistService->addToBlacklist($validated);
            return $this->successResponse($blacklist, 'Contact added to blacklist successfully', 201);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function remove(Contact $contact)
    {
        try {
            $this->blacklistService->removeFromBlacklist($contact);
            return $this->successResponse(null, 'Contact removed from blacklist successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
}