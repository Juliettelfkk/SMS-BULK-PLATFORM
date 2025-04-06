<?php

namespace App\Services\Contact;

use App\Models\Blacklist;
use App\Models\Campagne;
use App\Traits\QueryFilterTrait;
use Illuminate\Support\Facades\DB;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class BlacklistService
{
    use QueryFilterTrait;

    public function getAllBlacklists($perPage, $search = null, $filters = [])
    {
        $query = Blacklist::with('campaign')
            ->orderBy('created_at', 'desc');

        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('phone_number', 'like', "%{$search}%")
                  ->orWhere('reason', 'like', "%{$search}%");
            });
        }

        $this->applyFilters($query, $filters);
        
        // Get all blacklist entries
        $allBlacklists = $query->get();
        
        // Group by phone number
        $groupedByPhone = $allBlacklists->groupBy('phone_number')->map(function($group) {
            $firstItem = $group->first();
            
            // If any entry blocks all campaigns, return that one
            $blockAllItem = $group->firstWhere('block_all_campaigns', true);
            if ($blockAllItem) {
                return $blockAllItem;
            }
            
            // Otherwise, get the first entry for that phone number
            // (we'll display campaign-specific entries in the UI)
            
            // Get all campaign IDs for this phone
            $campaignIds = $group->pluck('campaign_id')->filter()->unique()->toArray();
            $firstItem->all_campaign_ids = $campaignIds;
            
            return $firstItem;
        });
        
        // Convert back to collection for pagination
        $uniqueBlacklists = $groupedByPhone->values();
        
        // Create a custom paginator
        $page = request()->input('page', 1);
        $total = $uniqueBlacklists->count();
        $items = $uniqueBlacklists->forPage($page, $perPage);
        
        return new LengthAwarePaginator(
            $items,
            $total,
            $perPage,
            $page,
            ['path' => request()->url(), 'query' => request()->query()]
        );
    }
    
    public function getBlacklist($id)
    {
        $blacklist = Blacklist::with('campaign')->findOrFail($id);
        
        // If this is a campaign-specific blacklist, get all related blacklists
        if (!$blacklist->block_all_campaigns) {
            // Get all blacklist entries for this phone
            $relatedBlacklists = Blacklist::where('phone_number', $blacklist->phone_number)
                ->where('block_all_campaigns', false)
                ->get();
            
            // Get all campaign IDs
            $campaignIds = $relatedBlacklists->pluck('campaign_id')->toArray();
            $blacklist->all_campaign_ids = $campaignIds;
            
            // Load all campaign details
            $campaigns = Campagne::whereIn('id', $campaignIds)->get();
            $blacklist->all_campaigns = $campaigns;
        }
        
        return $blacklist;
    }
    
    // Get all blacklist entries for a specific phone number
    public function getBlacklistsForPhone($phoneNumber)
    {
        return Blacklist::with('campaign')
            ->where('phone_number', $phoneNumber)
            ->get();
    }
    
    // New method: Get all blacklisted contacts for a specific campaign
    public function getBlacklistedContactsForCampaign($campaignId, $perPage = 10, $search = null)
    {
        $query = Blacklist::with('campaign')
            ->where(function($q) use ($campaignId) {
                // Get phone numbers blacklisted for this specific campaign
                $q->where('campaign_id', $campaignId)
                  ->where('block_all_campaigns', false)
                  // Or phone numbers blacklisted from all campaigns
                  ->orWhere('block_all_campaigns', true);
            })
            ->orderBy('created_at', 'desc');
            
        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('phone_number', 'like', "%{$search}%")
                  ->orWhere('reason', 'like', "%{$search}%");
            });
        }
        
        return $query->paginate($perPage);
    }
    
    // Get the count of blacklisted contacts for a campaign
    public function getBlacklistedContactsCountForCampaign($campaignId)
    {
        return Blacklist::where(function($q) use ($campaignId) {
                // Count phone numbers blacklisted for this specific campaign
                $q->where('campaign_id', $campaignId)
                  ->where('block_all_campaigns', false)
                  // Or phone numbers blacklisted from all campaigns
                  ->orWhere('block_all_campaigns', true);
            })
            ->count();
    }

    public function addToBlacklist(array $data)
    {
        try {
            DB::beginTransaction();
    
            // Make sure we have a phone number
            if (empty($data['phone'])) {
                throw new \Exception('Phone number is required');
            }
    
            if (!isset($data['block_all_campaigns'])) {
                $data['block_all_campaigns'] = false;
            }
    
            // Check if the phone is already blacklisted with block_all_campaigns
            $blockAllExists = Blacklist::where('phone_number', $data['phone'])
                ->where('block_all_campaigns', true)
                ->exists();
                
            // If already blacklisted with block_all_campaigns, return error
            if ($blockAllExists) {
                throw new \Exception('This phone number is already blacklisted from all campaigns');
            }
            
            // If we're blocking all campaigns, remove any existing blacklists for this phone
            if ($data['block_all_campaigns']) {
                Blacklist::where('phone_number', $data['phone'])->delete();
                
                // Create a single entry for all campaigns
                $blacklist = Blacklist::create([
                    'phone_number' => $data['phone'],
                    'reason' => $data['reason'],
                    'block_all_campaigns' => true,
                    'campaign_id' => null
                ]);
                
                $result = $blacklist->load('campaign');
            } else {
                // Need campaign IDs when not blocking all
                if (empty($data['campaign_ids']) || !is_array($data['campaign_ids'])) {
                    throw new \Exception('At least one campaign ID is required when not blocking all campaigns');
                }
                
                // Get existing campaign-specific blacklists
                $existingBlacklists = Blacklist::where('phone_number', $data['phone'])
                    ->where('block_all_campaigns', false)
                    ->get();
                    
                $existingCampaignIds = $existingBlacklists->pluck('campaign_id')->toArray();
                
                // Only add new entries for campaign IDs not already blacklisted
                $newCampaignIds = array_diff($data['campaign_ids'], $existingCampaignIds);
                
                // Create multiple blacklist entries, one for each campaign
                $blacklists = [];
                
                foreach ($newCampaignIds as $campaignId) {
                    $blacklist = Blacklist::create([
                        'phone_number' => $data['phone'],
                        'reason' => $data['reason'],
                        'block_all_campaigns' => false,
                        'campaign_id' => $campaignId
                    ]);
                    
                    $blacklists[] = $blacklist->load('campaign');
                }
                
                // Load all blacklist entries for this phone (including existing ones)
                $allBlacklists = Blacklist::with('campaign')
                    ->where('phone_number', $data['phone'])
                    ->where('block_all_campaigns', false)
                    ->get();
                
                // If we created new blacklists or have existing ones, use them
                if ($allBlacklists->isNotEmpty()) {
                    // Add the all_campaign_ids property to the first blacklist entry
                    $firstBlacklist = $allBlacklists->first();
                    $firstBlacklist->all_campaign_ids = $allBlacklists->pluck('campaign_id')->toArray();
                    
                    $result = $firstBlacklist;
                } else {
                    // This should never happen, but just in case
                    throw new \Exception('Failed to create blacklist entries');
                }
            }
    
            DB::commit();
            return $result;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function updateBlacklist($id, array $data)
    {
        try {
            DB::beginTransaction();
            
            // Find the blacklist entry
            $blacklist = Blacklist::findOrFail($id);
            $currentPhone = $blacklist->phone_number;
            $currentBlockAll = $blacklist->block_all_campaigns;
            
            // Make sure we have a phone number
            if (empty($data['phone'])) {
                throw new \Exception('Phone number is required');
            }
    
            // Check if we're switching from block-all to specific or vice versa
            $isSwitchingBlockType = isset($data['block_all_campaigns']) && 
                                   $blacklist->block_all_campaigns != $data['block_all_campaigns'];
            
            if (!$isSwitchingBlockType) {
                // Simple update case - update reason and phone_number
                if ($blacklist->block_all_campaigns) {
                    $blacklist->phone_number = $data['phone'];
                    $blacklist->reason = $data['reason'];
                    $blacklist->save();
                    $result = $blacklist->load('campaign');
                } else {
                    // For campaign-specific blacklists, update all entries for this phone
                    Blacklist::where('phone_number', $currentPhone)
                        ->where('block_all_campaigns', false)
                        ->update([
                            'phone_number' => $data['phone'],
                            'reason' => $data['reason']
                        ]);
                    
                    // Also handle campaign changes if needed
                    if (!empty($data['campaign_ids'])) {
                        // Get existing campaign IDs for this phone
                        $existingCampaignIds = Blacklist::where('phone_number', $data['phone'])
                            ->where('block_all_campaigns', false)
                            ->pluck('campaign_id')
                            ->toArray();
                        
                        // Remove blacklists for campaigns no longer selected
                        $campaignsToRemove = array_diff($existingCampaignIds, $data['campaign_ids']);
                        if (!empty($campaignsToRemove)) {
                            Blacklist::where('phone_number', $data['phone'])
                                ->whereIn('campaign_id', $campaignsToRemove)
                                ->delete();
                        }
                        
                        // Add new blacklists for newly selected campaigns
                        $campaignsToAdd = array_diff($data['campaign_ids'], $existingCampaignIds);
                        foreach ($campaignsToAdd as $campaignId) {
                            Blacklist::create([
                                'phone_number' => $data['phone'],
                                'reason' => $data['reason'],
                                'block_all_campaigns' => false,
                                'campaign_id' => $campaignId
                            ]);
                        }
                    }
                    
                    // Get all updated blacklist entries for this phone
                    $allBlacklists = Blacklist::with('campaign')
                        ->where('phone_number', $data['phone'])
                        ->where('block_all_campaigns', false)
                        ->get();
                    
                    if ($allBlacklists->isEmpty()) {
                        throw new \Exception('No blacklist entries found after update');
                    }
                    
                    // Return the first blacklist entry with all_campaign_ids
                    $firstBlacklist = $allBlacklists->first();
                    $firstBlacklist->all_campaign_ids = $allBlacklists->pluck('campaign_id')->toArray();
                    
                    $result = $firstBlacklist;
                }
            } else {
                // We're switching block types
                if ($data['block_all_campaigns']) {
                    // Switching from campaign-specific to block-all
                    
                    // Delete any blacklist entries for this phone
                    Blacklist::where('phone_number', $currentPhone)
                             ->delete();
                    
                    // Create a new block-all entry
                    $blacklist = Blacklist::create([
                        'phone_number' => $data['phone'],
                        'reason' => $data['reason'],
                        'block_all_campaigns' => true,
                        'campaign_id' => null
                    ]);
                    
                    $result = $blacklist->load('campaign');
                } else {
                    // Switching from block-all to campaign-specific
                    if (empty($data['campaign_ids'])) {
                        throw new \Exception('Campaign IDs are required when not blocking all campaigns');
                    }
                    
                    // Delete the block-all entry
                    Blacklist::where('phone_number', $currentPhone)
                             ->where('block_all_campaigns', true)
                             ->delete();
                    
                    // Create entries for each campaign
                    $blacklists = [];
                    foreach ($data['campaign_ids'] as $campaignId) {
                        $newBlacklist = Blacklist::create([
                            'phone_number' => $data['phone'],
                            'campaign_id' => $campaignId,
                            'reason' => $data['reason'],
                            'block_all_campaigns' => false
                        ]);
                        
                        $blacklists[] = $newBlacklist->load('campaign');
                    }
                    
                    // Return the first blacklist entry with all_campaign_ids
                    $firstBlacklist = $blacklists[0];
                    $firstBlacklist->all_campaign_ids = array_map(function($id) {
                        return (int)$id;
                    }, $data['campaign_ids']);
                    
                    $result = $firstBlacklist;
                }
            }
            
            DB::commit();
            return $result;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function removeFromBlacklist($id)
    {
        try {
            DB::beginTransaction();
            
            $blacklist = Blacklist::findOrFail($id);
            $phoneNumber = $blacklist->phone_number;
            
            // If blocking all campaigns, just delete that entry
            if ($blacklist->block_all_campaigns) {
                $blacklist->delete();
            } else {
                // For campaign-specific blacklists, delete all entries for this phone
                Blacklist::where('phone_number', $phoneNumber)
                         ->where('block_all_campaigns', false)
                         ->delete();
            }
            
            DB::commit();
            return true;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
}