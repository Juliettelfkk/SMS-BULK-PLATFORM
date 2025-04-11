<?php

namespace App\Services\Campagne;

use App\Models\Campagne;
use App\Models\Contact;
use App\Models\Blacklist;
use App\Models\Template;
use App\Services\SMS\SMSService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CampaignProcessorService
{
    protected $smsService;

    public function __construct(SMSService $smsService)
    {
        $this->smsService = $smsService;
    }

/**
 * Process a campaign - sending messages to all recipients
 * 
 * @param Campagne $campaign The campaign to process
 * @return array Processing result
 */
public function process(Campagne $campaign): array
{
    DB::beginTransaction();
    
    try {
        Log::info("Processing campaign #{$campaign->id}", [
            'name' => $campaign->name,
            'status' => $campaign->status
        ]);
        
        // Check if campaign is active before processing
        if ($campaign->status !== 'active') {
            DB::rollBack();
            return [
                'success' => false,
                'error' => 'Campaign is not active. Only active campaigns can be processed.'
            ];
        }
        
        // Determine message template/content
        $messageTemplate = $this->getMessageTemplate($campaign);
        if (empty($messageTemplate)) {
            DB::rollBack();
            return [
                'success' => false,
                'error' => 'No message content available. Please provide content or select a template.'
            ];
        }
        
        // Extract and log template variables 
        $templateVariables = $this->extractTemplateVariables($messageTemplate);
        Log::info("Template variables found", ['variables' => $templateVariables]);
        
        // Check if we have non-standard variables that require file data
        $nonStandardVars = $this->getNonStandardVariables($templateVariables);
        Log::info("Non-standard variables found", ['non_standard_vars' => $nonStandardVars]);
        
        // Parse contact_files - check if we have valid file data
        $files = $campaign->contact_files;
        if (is_string($files)) {
            $files = json_decode($files, true);
            Log::info("Parsed contact_files from string", ['files_count' => count($files ?? [])]);
        }
        $hasContactFiles = !empty($files) && is_array($files);
        
        // Check if we have direct contacts available
        $directContacts = $this->getCampaignContacts($campaign);
        $hasDirectContacts = !$directContacts->isEmpty();
        
        // Decision logic for processing method
        if ($hasContactFiles) {
            // We have contact files, use them
            Log::info("Using contact files for campaign", ['campaign_id' => $campaign->id]);
            return $this->processWithFileData($campaign, $messageTemplate, $nonStandardVars);
        } elseif (!empty($nonStandardVars)) {
            // We need non-standard variables but have no files
            if ($hasDirectContacts) {
                // Try to use direct contacts with standard variables only
                Log::warning("Campaign requires non-standard variables but no files found. Attempting with direct contacts.", [
                    'campaign_id' => $campaign->id,
                    'non_standard_vars' => $nonStandardVars
                ]);
                return $this->processWithFileData($campaign, $messageTemplate, $nonStandardVars);
            } else {
                // No direct contacts either
                DB::rollBack();
                return [
                    'success' => false,
                    'error' => 'Template requires additional data for variables: ' . implode(', ', $nonStandardVars) . 
                            '. Please upload a file with this data or add contacts.'
                ];
            }
        } elseif ($hasDirectContacts) {
            // No special variables or files, but we have direct contacts
            Log::info("Using direct contacts for campaign", ['campaign_id' => $campaign->id]);
            return $this->processWithDirectContacts($campaign, $messageTemplate, $templateVariables);
        } else {
            // No contacts at all
            DB::rollBack();
            return [
                'success' => false,
                'error' => 'No contacts found for this campaign. Please add contacts or upload a contact file.'
            ];
        }
        
    } catch (\Exception $e) {
        DB::rollBack();
        
        Log::error("Failed to process campaign", [
            'campaign_id' => $campaign->id,
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ]);
        
        return [
            'success' => false,
            'error' => $e->getMessage()
        ];
    }
}
    
    /**
     * Process campaign using data from contact files
     * 
     * @param Campagne $campaign
     * @param string $messageTemplate
     * @param array $nonStandardVars
     * @return array
     */
    protected function processWithFileData(Campagne $campaign, string $messageTemplate, array $nonStandardVars): array
    {
        // Parse contact_files as an array - not a string
        $files = $campaign->contact_files;
        $campName = $campaign->name;
        if (is_string($files)) {
            $files = json_decode($files, true);
            Log::info("Parsed contact_files from string", ['files_count' => count($files)]);
        }
        
        // Verify we have contact files
        if (empty($files) || !is_array($files)) {
            // Instead of error, check if we have non-standard variables
            if (!empty($nonStandardVars)) {
                Log::warning("Campaign requires non-standard variables but no files found. Checking if we can use direct contacts.", [
                    'campaign_id' => $campaign->id,
                    'non_standard_vars' => $nonStandardVars
                ]);
                
                // Get direct contacts from the database
                $contacts = $this->getCampaignContacts($campaign);
                
                if ($contacts->isEmpty()) {
                    DB::rollBack();
                    return [
                        'success' => false,
                        'error' => 'This template requires non-standard variables: ' . implode(', ', $nonStandardVars) . 
                                ', but no contact files or direct contacts were found.'
                    ];
                }
                
                // Process with direct contacts using standard variables
                Log::info("Falling back to direct contacts", [
                    'campaign_id' => $campaign->id,
                    'contact_count' => $contacts->count()
                ]);
                
                // Variables for tracking
                $sentCount = 0;
                $failedCount = 0;
                $messageIds = [];
                
                // Process each contact
                foreach ($contacts as $contact) {
                    // Skip if contact is blacklisted
                    if ($this->isContactBlacklisted($campaign, $contact->phone_number)) {
                        Log::info("Skipping blacklisted contact", [
                            'campaign_id' => $campaign->id,
                            'contact_id' => $contact->id,
                            'phone' => $contact->phone_number
                        ]);
                        continue;
                    }
                    
                    // Personalize message with standard variables only
                    $personalizedMessage = $this->personalizeMessage($messageTemplate, $contact, 
                                        array_diff($this->extractTemplateVariables($messageTemplate), $nonStandardVars));
                    
                    try {
                        // Send SMS to contact
                        $result = $this->smsService->send($contact->phone_number, $personalizedMessage, $campName);
                        
                        if ($result['success']) {
                            // Store the message ID for status tracking
                            $messageId = $result['message_id'] ?? null;
                            
                            // Check if contact already has a record
                            $existingRecord = $campaign->campaignRecipients()
                                ->where('contact_id', $contact->id)
                                ->first();
                                
                            if ($existingRecord) {
                                // Update existing record
                                $existingRecord->update([
                                    'status' => empty($messageId) ? 'failed' : 'sent',
                                    'sent_at' => now(),
                                    'scheduled_at' => $campaign->scheduled_at,
                                    'delivery_status' => empty($messageId) ? 'failed' : 'sent',
                                    'provider_message_id' => $messageId,
                                    'error' => empty($messageId) ? 'No message ID returned' : null
                                ]);
                                
                                $campaignContact = $existingRecord;
                            } else {
                                // Create new record
                                $campaignContact = $campaign->campaignRecipients()->create([
                                    'contact_id' => $contact->id,
                                    'status' => empty($messageId) ? 'failed' : 'sent',
                                    'sent_at' => now(),
                                    'scheduled_at' => $campaign->scheduled_at,
                                    'delivery_status' => empty($messageId) ? 'failed' : 'sent',
                                    'provider_message_id' => $messageId,
                                    'error' => empty($messageId) ? 'No message ID returned' : null
                                ]);
                            }
                            
                            if (!empty($messageId)) {
                                $messageIds[$contact->id] = $messageId;
                                $sentCount++;
                            } else {
                                $failedCount++;
                            }
                        } else {
                            // Record failure - check if contact already has a record
                            $existingRecord = $campaign->campaignRecipients()
                                ->where('contact_id', $contact->id)
                                ->first();
                                
                            if ($existingRecord) {
                                // Update existing record
                                $existingRecord->update([
                                    'status' => 'failed',
                                    'sent_at' => now(),
                                    'scheduled_at' => $campaign->scheduled_at,
                                    'delivery_status' => 'failed',
                                    'error' => $result['error'] ?? 'Unknown error'
                                ]);
                            } else {
                                // Create new record
                                $campaign->campaignRecipients()->create([
                                    'contact_id' => $contact->id,
                                    'status' => 'failed',
                                    'sent_at' => now(),
                                    'scheduled_at' => $campaign->scheduled_at,
                                    'delivery_status' => 'failed',
                                    'error' => $result['error'] ?? 'Unknown error'
                                ]);
                            }
                            
                            $failedCount++;
                        }
                    } catch (\Exception $e) {
                        Log::error("Error sending campaign SMS to contact", [
                            'campaign_id' => $campaign->id,
                            'contact_id' => $contact->id,
                            'phone' => $contact->phone_number,
                            'error' => $e->getMessage()
                        ]);
                        
                        // Record failure - check if contact already has a record
                        $existingRecord = $campaign->campaignRecipients()
                            ->where('contact_id', $contact->id)
                            ->first();
                            
                        if ($existingRecord) {
                            // Update existing record
                            $existingRecord->update([
                                'status' => 'failed',
                                'sent_at' => now(),
                                'scheduled_at' => $campaign->scheduled_at,
                                'delivery_status' => 'failed',
                                'error' => $e->getMessage()
                            ]);
                        } else {
                            // Create new record
                            $campaign->campaignRecipients()->create([
                                'contact_id' => $contact->id,
                                'status' => 'failed',
                                'sent_at' => now(),
                                'scheduled_at' => $campaign->scheduled_at,
                                'delivery_status' => 'failed',
                                'error' => $e->getMessage()
                            ]);
                        }
                        
                        $failedCount++;
                    }
                }
                
                // Update campaign status
                $campaign->sent_at = now();
                $campaign->save();
                
                DB::commit();
                
                return [
                    'success' => true,
                    'sent_count' => $sentCount,
                    'failed_count' => $failedCount,
                    'message_ids' => $messageIds
                ];
            }
        }
        
        // Variables for tracking
        $sentCount = 0;
        $failedCount = 0;
        $messageIds = [];
        $contactData = [];
        
        // Process each contact file
        foreach ($files as $file) {
            // Skip files with errors
            if (!empty($file['error_message']) || empty($file['content'])) {
                Log::warning("Skipping file with errors", [
                    'file_id' => $file['id'], 
                    'error' => $file['error_message'] ?? 'No content'
                ]);
                continue;
            }
            
            // Log headers to help diagnose issues
            Log::info("Processing file headers", [
                'file_id' => $file['id'],
                'headers' => $file['headers'] ?? 'No headers',
                'non_standard_vars' => $nonStandardVars
            ]);
            
            // Check if file has required headers
            $fileHasRequiredVars = $this->fileHasRequiredVars($file['headers'] ?? [], $nonStandardVars);
            if (!$fileHasRequiredVars) {
                Log::warning("File missing required variables", [
                    'file_id' => $file['id'],
                    'missing_vars' => array_diff($nonStandardVars, array_map('strtolower', $file['headers'] ?? []))
                ]);
                continue;
            }
            
            // Create temp file and extract contact data
            $tempFile = $this->createTempFileFromBase64($file['content']);
            if (!$tempFile) {
                Log::error("Failed to create temp file", ['file_id' => $file['id']]);
                continue;
            }
            
            // Extract contact data from file
            $fileContacts = $this->extractContactsFromFile($tempFile, $file['type'], $nonStandardVars);
            unlink($tempFile); // Clean up temp file
            
            // Log extracted contacts
            Log::info("Extracted contacts from file", [
                'file_id' => $file['id'],
                'contact_count' => count($fileContacts)
            ]);
            
            // Merge with existing contact data
            $contactData = array_merge($contactData, $fileContacts);
        }
        
        // If we have no valid contact data, return error
        if (empty($contactData)) {
            DB::rollBack();
            return [
                'success' => false,
                'error' => 'No valid contacts found in the provided files with the required variables.'
            ];
        }
        
        // Log contact data for debugging
        Log::info("Processing contacts with data", [
            'contact_count' => count($contactData),
            'first_contact_data' => !empty($contactData) ? $contactData[0] : 'No contacts'
        ]);
        
        // Process each contact with their personalized data
        foreach ($contactData as $contactInfo) {
            $phoneNumber = $contactInfo['phone_number'] ?? null;
            
            // Skip if no phone number
            if (empty($phoneNumber)) {
                continue;
            }
            
            // Personalize message with contact data
            $personalizedMessage = $this->personalizeMessageWithData($messageTemplate, $contactInfo);
            
            // Create or get contact record
            $contact = Contact::firstOrCreate(
                ['phone_number' => $phoneNumber],
                [
                    'full_name' => $contactInfo['full_name'] ?? null,
                    'email' => $contactInfo['email'] ?? null,
                    'address' => $contactInfo['address'] ?? null,
                ]
            );
            
            // Skip if contact is blacklisted
            if ($this->isContactBlacklisted($campaign, $phoneNumber)) {
                // Log that this contact was skipped due to blacklist
                Log::info("Skipping blacklisted contact", [
                    'campaign_id' => $campaign->id,
                    'phone' => $phoneNumber
                ]);
                continue; // Skip to next contact
            }

            try {
                // Send SMS to contact
                $result = $this->smsService->send($phoneNumber, $personalizedMessage, $campName);
                
                if ($result['success']) {
                    // Store the message ID for status tracking
                    $messageId = $result['message_id'] ?? null;
                    
                    // Check if contact already has a record
                    $existingRecord = $campaign->campaignRecipients()
                        ->where('contact_id', $contact->id)
                        ->first();
                        
                    if ($existingRecord) {
                        // Update existing record
                        $existingRecord->update([
                            'status' => empty($messageId) ? 'failed' : 'sent',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => empty($messageId) ? 'failed' : 'sent',
                            'provider_message_id' => $messageId,
                            'error' => empty($messageId) ? 'No message ID returned' : null
                        ]);
                        
                        $campaignContact = $existingRecord;
                    } else {
                        // Create new record
                        $campaignContact = $campaign->campaignRecipients()->create([
                            'contact_id' => $contact->id,
                            'status' => empty($messageId) ? 'failed' : 'sent',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => empty($messageId) ? 'failed' : 'sent',
                            'provider_message_id' => $messageId,
                            'error' => empty($messageId) ? 'No message ID returned' : null
                        ]);
                    }
                    
                    if (!empty($messageId)) {
                        $messageIds[$contact->id] = $messageId;
                        $sentCount++;
                    } else {
                        $failedCount++;
                    }
                } else {
                    // Record failure - check if contact already has a record
                    $existingRecord = $campaign->campaignRecipients()
                        ->where('contact_id', $contact->id)
                        ->first();
                        
                    if ($existingRecord) {
                        // Update existing record
                        $existingRecord->update([
                            'status' => 'failed',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => 'failed',
                            'error' => $result['error'] ?? 'Unknown error'
                        ]);
                    } else {
                        // Create new record
                        $campaign->campaignRecipients()->create([
                            'contact_id' => $contact->id,
                            'status' => 'failed',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => 'failed',
                            'error' => $result['error'] ?? 'Unknown error'
                        ]);
                    }
                    
                    $failedCount++;
                }
            } catch (\Exception $e) {
                Log::error("Error sending campaign SMS to contact", [
                    'campaign_id' => $campaign->id,
                    'phone' => $phoneNumber,
                    'error' => $e->getMessage()
                ]);
                
                // Record failure if contact exists
                if ($contact->id) {
                    // Check if contact already has a record
                    $existingRecord = $campaign->campaignRecipients()
                        ->where('contact_id', $contact->id)
                        ->first();
                        
                    if ($existingRecord) {
                        // Update existing record
                        $existingRecord->update([
                            'status' => 'failed',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => 'failed',
                            'error' => $e->getMessage()
                        ]);
                    } else {
                        // Create new record
                        $campaign->campaignRecipients()->create([
                            'contact_id' => $contact->id,
                            'status' => 'failed',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => 'failed',
                            'error' => $e->getMessage()
                        ]);
                    }
                }
                
                $failedCount++;
            }
        }
        
        // Update campaign status
        $campaign->sent_at = now();
        $campaign->save();
        
        DB::commit();
        
        return [
            'success' => true,
            'sent_count' => $sentCount,
            'failed_count' => $failedCount,
            'message_ids' => $messageIds
        ];
    }
    
    /**
     * Process campaign using direct contacts (from database)
     * 
     * @param Campagne $campaign
     * @param string $messageTemplate
     * @param array $templateVariables Standard template variables
     * @return array
     */
    protected function processWithDirectContacts(Campagne $campaign, string $messageTemplate, array $templateVariables): array
    {
        // Get all contacts for this campaign
        $contacts = $this->getCampaignContacts($campaign);
        
        if ($contacts->isEmpty()) {
            DB::rollBack();
            return [
                'success' => false,
                'error' => 'No contacts found for this campaign'
            ];
        }
        
        // Variables for tracking
        $sentCount = 0;
        $failedCount = 0;
        $messageIds = [];
        $campName = $campaign->name;
        
        // Process each contact
        foreach ($contacts as $contact) {
            // Skip if contact is blacklisted
            if ($this->isContactBlacklisted($campaign, $contact->phone_number)) {
                Log::info("Skipping blacklisted contact", [
                    'campaign_id' => $campaign->id,
                    'contact_id' => $contact->id,
                    'phone' => $contact->phone_number
                ]);
                continue;
            }
            
            // Personalize message with standard variables
            $personalizedMessage = $this->personalizeMessage($messageTemplate, $contact, $templateVariables);
            
            try {
                // Send SMS to contact
                $result = $this->smsService->send(
                    $contact->phone_number,
                    $personalizedMessage,
                    $campName
                );
                
                if ($result['success']) {
                    // Store the message ID for status tracking
                    $messageId = $result['message_id'] ?? null;
                    
                    // Check if contact already has a record
                    $existingRecord = $campaign->campaignRecipients()
                        ->where('contact_id', $contact->id)
                        ->first();
                        
                    if ($existingRecord) {
                        // Update existing record
                        $existingRecord->update([
                            'status' => empty($messageId) ? 'failed' : 'sent',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => empty($messageId) ? 'failed' : 'sent',
                            'provider_message_id' => $messageId,
                            'error' => empty($messageId) ? 'No message ID returned' : null
                        ]);
                        
                        $campaignContact = $existingRecord;
                    } else {
                        // Create new record
                        $campaignContact = $campaign->campaignRecipients()->create([
                            'contact_id' => $contact->id,
                            'status' => empty($messageId) ? 'failed' : 'sent',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => empty($messageId) ? 'failed' : 'sent',
                            'provider_message_id' => $messageId,
                            'error' => empty($messageId) ? 'No message ID returned' : null
                        ]);
                    }
                    
                    if (!empty($messageId)) {
                        $messageIds[$contact->id] = $messageId;
                        $sentCount++;
                    } else {
                        $failedCount++;
                    }
                } else {
                    // Record failure - check if contact already has a record
                    $existingRecord = $campaign->campaignRecipients()
                        ->where('contact_id', $contact->id)
                        ->first();
                        
                    if ($existingRecord) {
                        // Update existing record
                        $existingRecord->update([
                            'status' => 'failed',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => 'failed',
                            'error' => $result['error'] ?? 'Unknown error'
                        ]);
                    } else {
                        // Create new record
                        $campaign->campaignRecipients()->create([
                            'contact_id' => $contact->id,
                            'status' => 'failed',
                            'sent_at' => now(),
                            'scheduled_at' => $campaign->scheduled_at,
                            'delivery_status' => 'failed',
                            'error' => $result['error'] ?? 'Unknown error'
                        ]);
                    }
                    
                    $failedCount++;
                }
            } catch (\Exception $e) {
                Log::error("Error sending campaign SMS to contact", [
                    'campaign_id' => $campaign->id,
                    'contact_id' => $contact->id,
                    'phone' => $contact->phone_number,
                    'error' => $e->getMessage()
                ]);
                
                // Record failure - check if contact already has a record
                $existingRecord = $campaign->campaignRecipients()
                    ->where('contact_id', $contact->id)
                    ->first();
                    
                if ($existingRecord) {
                    // Update existing record
                    $existingRecord->update([
                        'status' => 'failed',
                        'sent_at' => now(),
                        'scheduled_at' => $campaign->scheduled_at,
                        'delivery_status' => 'failed',
                        'error' => $e->getMessage()
                    ]);
                } else {
                    // Create new record
                    $campaign->campaignRecipients()->create([
                        'contact_id' => $contact->id,
                        'status' => 'failed',
                        'sent_at' => now(),
                        'scheduled_at' => $campaign->scheduled_at,
                        'delivery_status' => 'failed',
                        'error' => $e->getMessage()
                    ]);
                }
                
                $failedCount++;
            }
        }
        
        // Update campaign status
        $campaign->sent_at = now();
        $campaign->save();
        
        DB::commit();
        
        return [
            'success' => true,
            'sent_count' => $sentCount,
            'failed_count' => $failedCount,
            'message_ids' => $messageIds
        ];
    }
    
/**
 * Check if contact is blacklisted for the campaign
 * 
 * @param Campagne $campaign
 * @param string $phoneNumber
 * @return bool
 */
protected function isContactBlacklisted(Campagne $campaign, $phoneNumber): bool
{
    // Check global blacklist (block_all_campaigns = true)
    $globallyBlacklisted = \App\Models\Blacklist::where('phone_number', $phoneNumber)
        ->where('block_all_campaigns', true)
        ->exists();
        
    if ($globallyBlacklisted) {
        return true;
    }
    
    // Check campaign-specific blacklist
    $campaignBlacklisted = \App\Models\Blacklist::where('phone_number', $phoneNumber)
        ->where('campaign_id', $campaign->id)
        ->where('block_all_campaigns', false)
        ->exists();
        
    return $campaignBlacklisted;
}

    /**
     * Extract variables from template
     * 
     * @param string $template
     * @return array
     */
    protected function extractTemplateVariables(string $template): array
    {
        preg_match_all('/\{([^}]+)\}/', $template, $matches);
        return array_unique($matches[1] ?? []);
    }
    
    /**
     * Get non-standard variables from template variables
     * 
     * @param array $templateVars
     * @return array
     */
    protected function getNonStandardVariables(array $templateVars): array
    {
        // Get standard variables from config
        $standardVariables = config('templates.standard_variables', []);
        $standardVarNames = array_column($standardVariables, 'name');
        
        // Find non-standard variables
        return array_filter($templateVars, function($var) use ($standardVarNames) {
            return !in_array($var, $standardVarNames);
        });
    }
    
    /**
     * Check if file headers contain all required variables
     * 
     * @param array $headers
     * @param array $requiredVars
     * @return bool
     */
    protected function fileHasRequiredVars(array $headers, array $requiredVars): bool
    {
        $normalizedHeaders = array_map('strtolower', $headers);
        
        foreach ($requiredVars as $var) {
            if (!in_array(strtolower($var), $normalizedHeaders)) {
                return false;
            }
        }
        
        return true;
    }
    
    /**
     * Create a temporary file from base64 content
     * 
     * @param string $base64Content
     * @return string|false Path to temporary file or false on failure
     */
    protected function createTempFileFromBase64(string $base64Content)
    {
        $tempFile = tempnam(sys_get_temp_dir(), 'campaign_');
        if ($tempFile === false) {
            return false;
        }
        
        // Remove any BOM markers or other encoding artifacts
        if (substr($base64Content, 0, 4) === '77u/') {
            $base64Content = substr($base64Content, 4);
        }
        
        $content = base64_decode($base64Content);
        if ($content === false) {
            unlink($tempFile);
            return false;
        }
        
        if (file_put_contents($tempFile, $content) === false) {
            unlink($tempFile);
            return false;
        }
        
        return $tempFile;
    }
    
    /**
     * Extract contacts with their data from a file
     * 
     * @param string $filePath
     * @param string $fileType
     * @param array $requiredVars
     * @return array
     */
    protected function extractContactsFromFile(string $filePath, string $fileType, array $requiredVars): array
    {
        $contacts = [];
        
        try {
            // Use different methods based on file type
            if (in_array(strtolower($fileType), ['xlsx', 'xls'])) {
                $contacts = $this->extractContactsFromExcel($filePath, $requiredVars);
            } else {
                $contacts = $this->extractContactsFromCsv($filePath, $requiredVars);
            }
        } catch (\Exception $e) {
            Log::error("Error extracting contacts from file", [
                'file' => $filePath, 
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
        }
        
        return $contacts;
    }
    
    /**
     * Extract contacts from Excel file
     * 
     * @param string $filePath
     * @param array $requiredVars
     * @return array
     */
    protected function extractContactsFromExcel(string $filePath, array $requiredVars): array
    {
        $contacts = [];
        
        try {
            // Create reader for Excel
            $reader = \PhpOffice\PhpSpreadsheet\IOFactory::createReaderForFile($filePath);
            $reader->setReadDataOnly(true);
            
            // Load spreadsheet
            $spreadsheet = $reader->load($filePath);
            $worksheet = $spreadsheet->getActiveSheet();
            
            // Get headers from first row
            $headers = [];
            $headerRow = $worksheet->getRowIterator(1)->current();
            $cellIterator = $headerRow->getCellIterator();
            $cellIterator->setIterateOnlyExistingCells(false);
            
            foreach ($cellIterator as $cell) {
                $headers[] = strtolower(trim($cell->getValue()));
            }
            
            // Find required column indexes
            $phoneColIndex = array_search('phone_number', $headers);
            if ($phoneColIndex === false) {
                throw new \Exception("Phone number column not found in file");
            }
            
            // Find indexes for all required vars
            $varIndexes = [];
            foreach ($requiredVars as $var) {
                $index = array_search(strtolower($var), $headers);
                if ($index !== false) {
                    $varIndexes[$var] = $index;
                }
            }
            
            // Standard fields indexes
            $nameColIndex = array_search('full_name', $headers);
            $emailColIndex = array_search('email', $headers);
            $addressColIndex = array_search('address', $headers);
            
            // Process data rows
            foreach ($worksheet->getRowIterator(2) as $row) {
                $rowData = [];
                $cellIterator = $row->getCellIterator();
                $cellIterator->setIterateOnlyExistingCells(false);
                
                // Convert row to array
                $rowArray = [];
                foreach ($cellIterator as $cell) {
                    $rowArray[] = $cell->getValue();
                }
                
                // Skip if no phone number
                if (empty($rowArray[$phoneColIndex])) {
                    continue;
                }
                
                // Add phone number
                $rowData['phone_number'] = $rowArray[$phoneColIndex];
                
                // Add standard fields if available
                if ($nameColIndex !== false) {
                    $rowData['full_name'] = $rowArray[$nameColIndex] ?? 'NaN';
                }
                if ($emailColIndex !== false) {
                    $rowData['email'] = $rowArray[$emailColIndex] ?? 'NaN';
                }
                if ($addressColIndex !== false) {
                    $rowData['address'] = $rowArray[$addressColIndex] ?? 'NaN';
                }
                
                // Add required variables
                foreach ($varIndexes as $var => $index) {
                    $rowData[$var] = $rowArray[$index] ?? 'NaN';
                }
                
                $contacts[] = $rowData;
            }
            
            return $contacts;
        } catch (\Exception $e) {
            Log::error("Error reading Excel file: " . $e->getMessage(), [
                'file' => $filePath,
                'trace' => $e->getTraceAsString()
            ]);
            return [];
        }
    }
    
    /**
     * Extract contacts from CSV file
     * 
     * @param string $filePath
     * @param array $requiredVars
     * @return array
     */
    protected function extractContactsFromCsv(string $filePath, array $requiredVars): array
    {
        $contacts = [];
        
        try {
            // Read the file content
            $content = file_get_contents($filePath);
            
            // Detect and remove UTF-8 BOM if present
            $bom = pack('H*', 'EFBBBF');
            $content = preg_replace("/^$bom/", '', $content);
            
            // Write cleaned content back to file
            file_put_contents($filePath, $content);
            
            // Use fgetcsv for more reliable CSV parsing
            $file = fopen($filePath, 'r');
            if ($file === false) {
                throw new \Exception("Failed to open CSV file");
            }
            
            // Get headers
            $headers = fgetcsv($file);
            if ($headers === false) {
                throw new \Exception("Failed to read CSV headers");
            }
            
            // Convert headers to lowercase
            $headers = array_map('strtolower', array_map('trim', $headers));
            
            // Find required column indexes
            $phoneColumnIndex = array_search('phone_number', $headers);
            if ($phoneColumnIndex === false) {
                throw new \Exception("Phone number column not found in file");
            }
            
            // Log headers and required vars
            Log::info("CSV headers and required vars", [
                'headers' => $headers,
                'required_vars' => $requiredVars,
                'phone_column_index' => $phoneColumnIndex
            ]);
            
            // Process rows
            while (($row = fgetcsv($file)) !== false) {
                // Skip empty rows
                if (empty($row)) {
                    continue;
                }
                
                // Skip if phone column doesn't exist or is empty
                if (!isset($row[$phoneColumnIndex]) || empty($row[$phoneColumnIndex])) {
                    continue;
                }
                
                $contact = [
                    'phone_number' => $row[$phoneColumnIndex]
                ];
                
                // Add standard fields
                foreach (['full_name', 'email', 'address'] as $field) {
                    $index = array_search($field, $headers);
                    if ($index !== false && isset($row[$index])) {
                        $contact[$field] = $row[$index];
                    } else {
                        $contact[$field] = 'NaN';
                    }
                }
                
                // Add required variables
                foreach ($requiredVars as $var) {
                    $index = array_search(strtolower($var), $headers);
                    if ($index !== false && isset($row[$index])) {
                        $contact[$var] = $row[$index];
                    } else {
                        $contact[$var] = 'NaN';
                    }
                }
                
                $contacts[] = $contact;
            }
            
            fclose($file);
            
            // Log extracted contacts
            Log::info("Extracted contacts from CSV", [
                'count' => count($contacts),
                'first_contact' => !empty($contacts) ? $contacts[0] : 'No contacts'
            ]);
            
            return $contacts;
        } catch (\Exception $e) {
            Log::error("Error reading CSV file: " . $e->getMessage(), [
                'file' => $filePath,
                'trace' => $e->getTraceAsString()
            ]);
            return [];
        }
    }
    
    /**
     * Personalize message with contact data (for direct contacts)
     * 
     * @param string $template
     * @param Contact $contact
     * @param array $templateVars
     * @return string
     */
    protected function personalizeMessage(string $template, Contact $contact, array $templateVars): string
    {
        // Standard replacements
        $replacements = [
            'full_name' => $contact->full_name ?? 'NaN',
            'email' => $contact->email ?? 'NaN',
            'phone_number' => $contact->phone_number,
            'address' => $contact->address ?? 'NaN',
            'date' => now()->format('Y-m-d'),
            'time' => now()->format('H:i'),
            'datetime' => now()->format('Y-m-d H:i'),
        ];
        
        // Build replacement array for template
        $templateReplacements = [];
        foreach ($templateVars as $var) {
            $value = $replacements[$var] ?? 'NaN';
            $templateReplacements['{' . $var . '}'] = $value;
        }
        
        // Replace variables in template
        return str_replace(
            array_keys($templateReplacements),
            array_values($templateReplacements),
            $template
        );
    }
    
    /**
     * Personalize message with file-based contact data
     * 
     * @param string $template
     * @param array $contactData
     * @return string
     */
    protected function personalizeMessageWithData(string $template, array $contactData): string
    {
        // Extract variables from template
        preg_match_all('/\{([^}]+)\}/', $template, $matches);
        $variables = $matches[1] ?? [];
        
        // Build replacement array
        $replacements = [];
        foreach ($variables as $var) {
            $value = $contactData[$var] ?? 'NaN';
            $replacements['{' . $var . '}'] = $value;
        }
        
        // Replace variables in template
        return str_replace(
            array_keys($replacements),
            array_values($replacements),
            $template
        );
    }
    
    /**
     * Get message template from campaign
     * 
     * @param Campagne $campaign
     * @return string
     */
    protected function getMessageTemplate(Campagne $campaign): string
    {
        // If campaign has direct content, use it
        if (!empty($campaign->content)) {
            return $campaign->content;
        }
        
        // Otherwise, get content from template
        if ($campaign->template_id) {
            $template = Template::find($campaign->template_id);
            if ($template) {
                return $template->content;
            }
        }
        
        // If no content at all, return empty string
        return '';
    }
    
    /**
     * Get all contacts for a campaign (from direct contacts and groups)
     * 
     * @param Campagne $campaign
     * @return \Illuminate\Database\Eloquent\Collection
     */
    protected function getCampaignContacts(Campagne $campaign)
    {
        // Get contact IDs from both direct contacts and groups
        $contactIds = $campaign->contacts()->pluck('contacts.id')->toArray();
        
        // Get contacts from groups if any
        $groupContactIds = $campaign->ContactGroups()
            ->with('contacts:id')
            ->get()
            ->pluck('contacts.*.id')
            ->flatten()
            ->unique()
            ->toArray();
        
        // Combine all contact IDs
        $allContactIds = array_unique(array_merge($contactIds, $groupContactIds));
        
        // Return contacts with valid phone numbers
        return Contact::whereIn('id', $allContactIds)
            ->whereNotNull('phone_number')
            ->get();
    }
    
    /**
     * Check if a contact has already been processed for this campaign
     * 
     * @param Campagne $campaign
     * @param Contact $contact
     * @return bool
     */
    protected function isContactProcessed(Campagne $campaign, Contact $contact): bool
    {
        return $campaign->campaignRecipients()
            ->where('contact_id', $contact->id)
            ->exists();
    }
}