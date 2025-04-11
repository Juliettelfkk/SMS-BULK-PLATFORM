<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaginationResource;
use App\Models\Blacklist;
use App\Models\Campagne;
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
            $format = $request->input('format', null); // Get format (csv or xlsx)

            // If a format is requested, export the data
            if ($format && in_array($format, ['csv', 'xlsx'])) {
                // Call the export method from BaseExport
                return (new \App\Exports\BaseExport())->export(Blacklist::class, $format);
            }
            $blacklists = $this->blacklistService->getAllBlacklists($perPage, $search, $filters);
            
            // Now add all_campaigns to each item in the blacklist
            foreach ($blacklists as $blacklist) {
                if (isset($blacklist->all_campaign_ids) && is_array($blacklist->all_campaign_ids) && !empty($blacklist->all_campaign_ids)) {
                    $allCampaigns = Campagne::whereIn('id', $blacklist->all_campaign_ids)->get();
                    $blacklist->all_campaigns = $allCampaigns;
                }
            }
            
            return new PaginationResource($blacklists);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function show($id)
    {
        try {
            $blacklist = $this->blacklistService->getBlacklist($id);
            
            // For campaign-specific blacklists, get all entries for this phone number
            if (!$blacklist->block_all_campaigns) {
                $allForPhone = $this->blacklistService->getBlacklistsForPhone($blacklist->phone_number);
                $campaignIds = $allForPhone->pluck('campaign_id')->toArray();
                
                // Set as virtual properties
                $blacklist->all_campaign_ids = $campaignIds;
                
                // Also load all campaign details
                $campaigns = Campagne::whereIn('id', $campaignIds)->get();
                $blacklist->all_campaigns = $campaigns;
            }
            
            return $this->successResponse($blacklist, 'Blacklist entry retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 404);
        }
    }
    
    // New method to get blacklisted contacts for a specific campaign
    public function getByCampaign(Request $request, $campaignId)
    {
        try {
            // Validate that the campaign exists
            $campaign = Campagne::findOrFail($campaignId);
            
            $perPage = $request->input('per_page', 10);
            $search = $request->input('search');
            
            $blacklistedContacts = $this->blacklistService->getBlacklistedContactsForCampaign(
                $campaignId, 
                $perPage, 
                $search
            );
            
            return new PaginationResource($blacklistedContacts);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), $e instanceof \Illuminate\Database\Eloquent\ModelNotFoundException ? 404 : 500);
        }
    }
    
    // New method to get count of blacklisted contacts for a campaign
    public function getCountByCampaign($campaignId)
    {
        try {
            // Validate that the campaign exists
            $campaign = Campagne::findOrFail($campaignId);
            
            $count = $this->blacklistService->getBlacklistedContactsCountForCampaign($campaignId);
            
            return $this->successResponse(['count' => $count], 'Blacklisted contacts count retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), $e instanceof \Illuminate\Database\Eloquent\ModelNotFoundException ? 404 : 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'phone' => 'required|string',
            'reason' => 'required|string',
            'block_all_campaigns' => 'boolean',
            'campaign_ids' => 'required_if:block_all_campaigns,false|array',
            'campaign_ids.*' => 'exists:campagnes,id'
        ]);

        try {
            $blacklist = $this->blacklistService->addToBlacklist($validated);
            return $this->successResponse($blacklist, 'Phone number added to blacklist successfully', 201);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'phone' => 'required|string',
            'reason' => 'required|string',
            'block_all_campaigns' => 'boolean',
            'campaign_ids' => 'required_if:block_all_campaigns,false|array',
            'campaign_ids.*' => 'exists:campagnes,id'
        ]);

        try {
            $blacklist = $this->blacklistService->updateBlacklist($id, $validated);
            return $this->successResponse($blacklist, 'Blacklist entry updated successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function destroy($id)
    {
        try {
            $this->blacklistService->removeFromBlacklist($id);
            return $this->successResponse(null, 'Phone number removed from blacklist successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
}