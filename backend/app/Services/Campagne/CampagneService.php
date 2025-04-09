<?php

namespace App\Services\Campagne;

use App\Models\Campagne;
use App\Models\Contact;
use App\Models\ContactGroup;
use App\Models\Template;
use App\Traits\QueryFilterTrait;
use App\Services\Contact\ContactImportService;
use App\Services\SMS\SMSService;
use App\Services\Campagne\CampaignProcessorService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use PhpOffice\PhpSpreadsheet\IOFactory;
use League\Csv\Reader;
use Illuminate\Validation\ValidationException;

class CampagneService
{
    use QueryFilterTrait;

    protected $contactImportService;
    protected $smsService;
    protected $campaignProcessor;

    public function __construct(
        ContactImportService $contactImportService, 
        SMSService $smsService,
        CampaignProcessorService $campaignProcessor
    )
    {
        $this->contactImportService = $contactImportService;
        $this->smsService = $smsService;
        $this->campaignProcessor = $campaignProcessor;
    }

    /**
     * Process a campaign - sending messages to all recipients
     * 
     * @param Campagne $campaign The campaign to process
     * @return array Processing result
     */
    public function processCampaign(Campagne $campaign): array
    {
        return $this->campaignProcessor->process($campaign);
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
    
    /**
     * Get message content from template or direct content
     * 
     * @param Campagne $campaign
     * @return string
     */
    protected function getMessageContent(Campagne $campaign): string
    {
        // If campaign has direct content, use it
        if (!empty($campaign->content)) {
            return $campaign->content;
        }
        
        // Otherwise, get content from template
        if ($campaign->template) {
            return $campaign->template->content;
        }
        
        // If no content at all, return empty string
        return '';
    }
    
    /**
     * Personalize message with contact variables
     * 
     * @param string $message
     * @param Contact $contact
     * @return string
     */
    protected function personalizeMessage(string $message, Contact $contact): string
    {
        // Replace standard variables
        $replacements = [
            '{full_name}' => $contact->full_name ?? '',
            '{email}' => $contact->email ?? '',
            '{phone_number}' => $contact->phone_number ?? '',
            '{address}' => $contact->address ?? '',
            '{date}' => now()->format('Y-m-d'),
            '{time}' => now()->format('H:i'),
            '{datetime}' => now()->format('Y-m-d H:i'),
        ];
        
        $personalizedMessage = str_replace(
            array_keys($replacements),
            array_values($replacements),
            $message
        );
        
        // Handle additional data if available
        if (!empty($contact->additional_data) && is_array($contact->additional_data)) {
            foreach ($contact->additional_data as $key => $value) {
                $personalizedMessage = str_replace(
                    '{' . $key . '}',
                    (string)$value,
                    $personalizedMessage
                );
            }
        }
        
        return $personalizedMessage;
    }

    // Keep existing methods...
    public function getAllCampagnes($perPage, $search = null, $filters = [])
    {
        $query = Campagne::with(['template', 'contacts', 'creator', 'type'])
            ->orderBy('created_at', 'desc');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('content', 'like', "%{$search}%");
            });
        }

        $this->applyFilters($query, $filters);
        return $query->paginate($perPage);
    }

    public function getCampagne(Campagne $campagne)
    {
        return $campagne->load(['template', 'contacts', 'creator', 'type'])->append('preview_content');
    }

    public function createCampagne(array $data)
    {
        try {
            DB::beginTransaction();

            // Validate template compatibility with contact method
            $this->validateTemplateCompatibility($data);

            // Handle content/template exclusivity
            $this->validateContentTemplateExclusivity($data);

            // Create the base campaign record
            $campagne = Campagne::create([
                'name' => $data['name'],
                'content' => $data['content'] ?? null,
                'template_id' => $data['template_id'] ?? null,
                'type_id' => $data['type_id'] ?? null,
                'status' => $data['status'] ?? 'inactive',
                'scheduled_at' => $data['scheduled_at'] ?? null,
                'schedule_type' => $data['schedule_type'] ?? 'date',
                'cron_expression' => $data['cron_expression'] ?? null,
                'contact_files' => [], // Initialize empty array for files
                'created_by' => auth()->id()
            ]);

            // Attach contacts if provided
            if (!empty($data['contacts'])) {
                $campagne->contacts()->attach($data['contacts']);
            }

            // Attach contact groups if provided
            if (!empty($data['contact_groups'])) {
                $this->attachContactGroups($campagne, $data['contact_groups']);
            }

            // Process uploaded files if provided (handling array of files)
            if (!empty($data['contact_files']) && is_array($data['contact_files'])) {
                $this->processContactFiles($campagne, $data['contact_files'], $data['template_id'] ?? null);
            } else if (!empty($data['contact_file'])) {
                // Handle single file for backward compatibility
                $this->processContactFiles($campagne, [$data['contact_file']], $data['template_id'] ?? null);
            }

            // Add a single contact if data is provided
            if (!empty($data['contact_data'])) {
                $this->addContactFromData($campagne, $data['contact_data']);
            }

            DB::commit();
            return $campagne->fresh(['template', 'contacts', 'creator', 'type']);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating campaign: ' . $e->getMessage(), [
                'exception' => $e,
                'data' => $data
            ]);
            throw $e;
        }
    }

    public function updateCampagne(Campagne $campagne, array $data)
    {
        try {
            DB::beginTransaction();
    
            // Validate template compatibility with contact method - pass the existing campaign
            $this->validateTemplateCompatibility($data, $campagne);
    
            // Handle content/template exclusivity
            $this->validateContentTemplateExclusivity($data, $campagne);
    
            // Prepare update data
            $updateData = [
                'name' => $data['name'] ?? $campagne->name,
                'type_id' => $data['type_id'] ?? $campagne->type_id,
                'status' => $data['status'] ?? $campagne->status,
                'scheduled_at' => $data['scheduled_at'] ?? $campagne->scheduled_at,
                'schedule_type' => $data['schedule_type'] ?? $campagne->schedule_type,
                'cron_expression' => $data['cron_expression'] ?? $campagne->cron_expression,
            ];
    
            // Handle content and template updates with proper exclusivity
            if (array_key_exists('template_id', $data)) {
                // If template_id is provided in the request (even if null)
                $updateData['template_id'] = $data['template_id'];
                
                // If template_id has a value, always clear content
                if (!empty($data['template_id'])) {
                    $updateData['content'] = null;
                }
            }
    
            if (array_key_exists('content', $data)) {
                // If content is provided in the request (even if empty)
                $updateData['content'] = $data['content'];
                
                // If content has a value, always clear template_id
                if (!empty($data['content'])) {
                    $updateData['template_id'] = null;
                }
            }
    
            $campagne->update($updateData);
    
            // Update contacts if provided
            if (isset($data['contacts'])) {
                $campagne->contacts()->sync($data['contacts']);
            }
    
            // Update contact groups if provided
            if (isset($data['contact_groups'])) {
                $this->attachContactGroups($campagne, $data['contact_groups'], true);
            }
    
            // Process uploaded files if provided (handling array of files)
            if (!empty($data['contact_files']) && is_array($data['contact_files'])) {
                $this->processContactFiles($campagne, $data['contact_files'], $data['template_id'] ?? $campagne->template_id);
            } else if (!empty($data['contact_file'])) {
                // Handle single file for backward compatibility
                $this->processContactFiles($campagne, [$data['contact_file']], $data['template_id'] ?? $campagne->template_id);
            }
    
            // Add a single contact if data is provided
            if (!empty($data['contact_data'])) {
                $this->addContactFromData($campagne, $data['contact_data']);
            }
    
            DB::commit();
            return $campagne->fresh(['template', 'contacts', 'creator', 'type']);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating campaign: ' . $e->getMessage(), [
                'exception' => $e,
                'campaign_id' => $campagne->id,
                'data' => $data
            ]);
            throw $e;
        }
    }

/**
 * Validate that content and template_id are not both provided
 * 
 * @param array $data Request data
 * @param Campagne|null $campagne The existing campaign if updating
 * @throws ValidationException If validation fails
 */
protected function validateContentTemplateExclusivity(array $data, ?Campagne $campagne = null)
{
    // Case 1: Both content and template_id are explicitly provided in the same request
    if (isset($data['content']) && isset($data['template_id']) && 
        !empty($data['content']) && !empty($data['template_id'])) {
        throw ValidationException::withMessages([
            'content' => ['You can only provide either template content or campaign content, not both.']
        ]);
    }

    // Case 2: For updates where content is provided (to replace template)
    if ($campagne && isset($data['content'])) {
        // If providing content (even empty content), we're good - update method will handle setting template_id to null
        return;
    }

    // Case 3: For updates where template_id is provided (to replace content)
    if ($campagne && isset($data['template_id'])) {
        // If providing template_id (even null template_id), we're good - update method will handle setting content to null
        return;
    }

    // Case 4: For new campaigns, ensure at least one is provided
    if (!$campagne && !isset($data['content']) && !isset($data['template_id'])) {
        throw ValidationException::withMessages([
            'content' => ['Either content or template must be provided for a new campaign.']
        ]);
    }

    // Case 5: For all other scenarios (partial updates that don't touch content/template),
    // no validation is needed as we're not changing the content/template relationship
}

    /**
     * Validate template compatibility with contact assignment method
     * 
     * @param array $data Request data
     * @param Campagne|null $campagne The existing campaign if updating
     * @throws ValidationException If validation fails
     */
    protected function validateTemplateCompatibility(array $data, ?Campagne $campagne = null)
    {
        // Skip validation if no template is provided
        if (empty($data['template_id'])) {
            return;
        }

        $template = Template::find($data['template_id']);
        if (!$template) {
            throw ValidationException::withMessages([
                'template_id' => ['Selected template not found']
            ]);
        }

        // Skip validation for templates without variables
        if (empty($template->variables)) {
            return;
        }

        // Get standard variables from config
        $standardVariables = config('templates.standard_variables', []);
        $standardVarNames = array_column($standardVariables, 'name');

        // Find non-standard variables in the template
        $nonStandardVars = array_filter($template->variables, function($var) use ($standardVarNames) {
            return !in_array($var, $standardVarNames);
        });

        // If template doesn't have non-standard variables, no validation needed
        if (empty($nonStandardVars)) {
            return;
        }

        // For existing campaigns being updated, check if existing files have required variables
        if ($campagne) {
            $existingFiles = $campagne->contact_files ?? [];
            
            // If the campaign has existing files, check if they contain the required headers
            if (!empty($existingFiles)) {
                $allHeaders = [];
                foreach ($existingFiles as $file) {
                    if (isset($file['headers']) && is_array($file['headers'])) {
                        $allHeaders = array_merge($allHeaders, $file['headers']);
                    }
                }
                
                // Extract unique headers
                $allHeaders = array_unique($allHeaders);
                
                // Check if all non-standard variables are in the headers
                $missingVars = [];
                foreach ($nonStandardVars as $var) {
                    if (!in_array($var, $allHeaders)) {
                        $missingVars[] = $var;
                    }
                }
                
                // If all required variables are present in existing files, validation passes
                if (empty($missingVars)) {
                    return;
                }
            }
        }

        // If no existing files have required vars, check if new files are being uploaded
        if (empty($data['contact_files']) && !isset($data['contact_file'])) {
            throw ValidationException::withMessages(['field' => ("Template uses non-standard variables: " . 
                implode(', ', $nonStandardVars) . 
                ". Please provide a file with the required headers.")]);
        }
    }

    public function deleteCampagne(Campagne $campagne)
    {
        return $campagne->delete();
    }

    public function getCampaignRecipients(Campagne $campagne, $perPage = 50, $status = null)
    {
        // Get actual campaign recipients from database
        $query = $campagne->campaignRecipients()
            ->with('contact')
            ->orderBy('created_at', 'desc');
    
        if ($status) {
            $query->where('status', $status);
        }
    
        $recipients = $query->paginate($perPage);
    
        // If we found actual recipients, return them
        if ($recipients->count() > 0) {
            return $recipients;
        }
    
        // If no recipients but we have contact files, read the actual contacts
        if (!empty($campagne->contact_files)) {
            $fileContacts = [];
            $index = 0;
            
            foreach ($campagne->contact_files as $file) {
                // Skip files with errors
                if (!empty($file['error_message'])) {
                    continue;
                }
                
                // Create a temporary file with the content
                $tempPath = tempnam(sys_get_temp_dir(), 'recipients_');
                file_put_contents($tempPath, base64_decode($file['content']));
                
                try {
                    // Extract real contacts based on file type
                    $contacts = [];
                    $fileType = strtolower($file['type']);
                    
                    // For Excel files
                    if (in_array($fileType, ['xlsx', 'xls'])) {
                        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($tempPath);
                        $worksheet = $spreadsheet->getActiveSheet();
                        $rows = $worksheet->toArray();
                        
                        // Get column indexes for name and phone
                        $headers = $file['headers'];
                        $nameIndex = array_search('full_name', array_map('strtolower', $headers));
                        $phoneIndex = array_search('phone_number', array_map('strtolower', $headers));
                        $emailIndex = array_search('email', array_map('strtolower', $headers));
                        
                        // Skip header row
                        for ($i = 1; $i < count($rows); $i++) {
                            $row = $rows[$i];
                            // Make sure we have a phone number
                            if ($phoneIndex !== false && !empty($row[$phoneIndex])) {
                                $index++;
                                $fileContacts[] = (object)[
                                    'id' => $index,
                                    'campagne_id' => $campagne->id,
                                    'status' => 'pending',
                                    'scheduled_at' => null,
                                    'sent_at' => null,
                                    'delivery_status' => 'not_sent',
                                    'error' => null,
                                    'created_at' => now()->format('Y-m-d H:i:s'),
                                    'updated_at' => now()->format('Y-m-d H:i:s'),
                                    'contact' => (object)[
                                        'id' => $index,
                                        'full_name' => $nameIndex !== false ? $row[$nameIndex] : "",
                                        'email' => $emailIndex !== false ? $row[$emailIndex] : "",
                                        'phone_number' => $row[$phoneIndex]
                                    ]
                                ];
                            }
                        }
                    } 
                    // For CSV files
                    else if ($fileType === 'csv') {
                        $csv = \League\Csv\Reader::createFromPath($tempPath, 'r');
                        $csv->setHeaderOffset(0);
                        
                        foreach ($csv->getRecords() as $rowIndex => $row) {
                            // Make sure we have a phone number
                            if (isset($row['phone_number']) && !empty($row['phone_number'])) {
                                $index++;
                                $fileContacts[] = (object)[
                                    'id' => $index,
                                    'campagne_id' => $campagne->id,
                                    'status' => 'pending',
                                    'scheduled_at' => null,
                                    'sent_at' => null,
                                    'delivery_status' => 'not_sent',
                                    'error' => null,
                                    'created_at' => now()->format('Y-m-d H:i:s'),
                                    'updated_at' => now()->format('Y-m-d H:i:s'),
                                    'contact' => (object)[
                                        'id' => $index,
                                        'full_name' => $row['full_name'] ?? "",
                                        'email' => $row['email'] ?? "",
                                        'phone_number' => $row['phone_number']
                                    ]
                                ];
                            }
                        }
                    }
                } catch (\Exception $e) {
                    // Log error but continue with other files
                    \Illuminate\Support\Facades\Log::error('Error extracting contacts from file: ' . $e->getMessage(), [
                        'campaign_id' => $campagne->id,
                        'file_id' => $file['id'],
                        'exception' => $e
                    ]);
                } finally {
                    // Clean up
                    @unlink($tempPath);
                }
            }
            
            // Create a custom collection
            return collect($fileContacts);
        }
    
        // Return empty collection if no files or recipients
        return collect([]);
    }
/**
 * Extract contacts from file
 * 
 * @param string $filePath Path to temporary file
 * @param string $fileType File type (csv, xlsx, xls)
 * @param array $headers File headers
 * @return array Array of contacts
 */
protected function extractContactsFromFile($filePath, $fileType, $headers)
{
    $contacts = [];
    
    // For Excel files
    if (in_array(strtolower($fileType), ['xlsx', 'xls'])) {
        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($filePath);
        $worksheet = $spreadsheet->getActiveSheet();
        $rows = $worksheet->toArray();
        
        // Skip header row
        array_shift($rows);
        
        foreach ($rows as $rowIndex => $row) {
            $contactData = $this->mapRowToContact($row, $headers);
            if (!empty($contactData)) {
                $contacts[] = $contactData;
            }
        }
    } 
    // For CSV files
    else {
        $csv = \League\Csv\Reader::createFromPath($filePath, 'r');
        $csv->setHeaderOffset(0);
        
        foreach ($csv->getRecords() as $rowIndex => $row) {
            $contactData = [];
            
            // Map CSV columns to contact fields
            foreach ($row as $columnName => $value) {
                $normalizedColumn = strtolower(trim($columnName));
                
                // Map standard fields
                if (in_array($normalizedColumn, ['full_name', 'phone_number', 'email', 'address'])) {
                    $contactData[$normalizedColumn] = $value;
                }
            }
            
            // Ensure contact has required fields
            if (!empty($contactData) && isset($contactData['phone_number'])) {
                $contacts[] = $contactData;
            }
        }
    }
    
    return $contacts;
}

/**
 * Map a data row to contact fields
 */
protected function mapRowToContact($row, $headers)
{
    $contact = [];
    
    foreach ($headers as $index => $header) {
        $normalizedHeader = strtolower(trim($header));
        $value = $row[$index] ?? '';
        
        // Map standard fields
        if (in_array($normalizedHeader, ['full_name', 'name', 'email', 'phone_number', 'address'])) {
            // Handle name/full_name variations
            if ($normalizedHeader === 'name') {
                $contact['full_name'] = $value;
            } else {
                $contact[$normalizedHeader] = $value;
            }
        }
    }
    
    // Ensure phone number exists
    if (empty($contact['phone_number'])) {
        return [];
    }
    
    return $contact;
}

    /**
     * Process and attach contact groups
     */
    protected function attachContactGroups(Campagne $campagne, array $groupIds, $sync = false)
    {
        // First, attach the groups to the campaign (for tracking)
        $method = $sync ? 'sync' : 'attach';
        $campagne->ContactGroups()->$method($groupIds);

        // Then, get all contacts from these groups to attach to the campaign
        $contactIds = ContactGroup::whereIn('id', $groupIds)
            ->with('contacts')
            ->get()
            ->pluck('contacts.*.id')
            ->flatten()
            ->unique()
            ->toArray();

        if ($sync) {
            // When syncing, we want to keep existing direct contacts and add group contacts
            $existingContacts = $campagne->contacts()->pluck('contacts.id')->toArray();
            $allContactIds = array_unique(array_merge($existingContacts, $contactIds));
            $campagne->contacts()->sync($allContactIds);
        } else {
            // Just attach new contacts from groups
            if (!empty($contactIds)) {
                $campagne->contacts()->attach($contactIds);
            }
        }
    }

    /**
     * Process contact files and store in campaign as JSONB
     */
    protected function processContactFiles(Campagne $campagne, array $files, $templateId = null)
    {
        // Track processed filenames to avoid duplicates
        $processedFilenames = [];
        $fileIdsAdded = [];

        // Get template variables if template is provided
        $templateVars = [];
        $nonStandardVars = [];
        if ($templateId) {
            $template = Template::find($templateId);
            if ($template && $template->variables) {
                $templateVars = $template->variables;
                
                // Get standard variables from config
                $standardVariables = config('templates.standard_variables', []);
                $standardVarNames = array_column($standardVariables, 'name');
                
                // Find non-standard variables in the template
                $nonStandardVars = array_filter($templateVars, function($var) use ($standardVarNames) {
                    return !in_array($var, $standardVarNames);
                });
            }
        }

        foreach ($files as $file) {
            try {
                // Log file details for debugging
                Log::info('Processing contact file', [
                    'filename' => $file->getClientOriginalName(),
                    'size' => $file->getSize(),
                    'mime' => $file->getMimeType(),
                    'extension' => $file->getClientOriginalExtension(),
                ]);

                // Get file information
                $originalName = $file->getClientOriginalName();

                // Skip if we've already processed a file with this name
                if (in_array($originalName, $processedFilenames)) {
                    Log::info("Skipping duplicate file: {$originalName}");
                    continue;
                }

                $processedFilenames[] = $originalName;
                $size = $file->getSize();
                $mimeType = $file->getMimeType();
                $extension = strtolower($file->getClientOriginalExtension());

                // Ensure extension is valid
                if (!in_array($extension, ['csv', 'xlsx', 'xls'])) {
                    throw ValidationException::withMessages([
                        'template_id' => ["Invalid file extension: {$extension} for file {$originalName}. Only CSV or Excel files are allowed."]
                    ]);
                }

                // Read file content as binary data
                $content = file_get_contents($file->getRealPath());
                if ($content === false) {
                    throw new \Exception("Failed to read file content for {$originalName}");
                }
                
                $base64Content = base64_encode($content);

                // Create a temporary file to analyze headers
                $tempPath = tempnam(sys_get_temp_dir(), 'campaign_');
                file_put_contents($tempPath, $content);
                
                // Get file headers and validate against template
                $headers = $this->getFileHeaders($tempPath, $extension);
                
                // Validate that file has phone number column
                if (!$this->fileHasPhoneNumberColumn($headers)) {
                    throw ValidationException::withMessages([
                        'template_id' => ["File {$originalName} does not contain a valid phone number column. Files must include a column named 'phone_number'"]
                    ]);
                }
                
                // Validate template compatibility
                if (!empty($nonStandardVars)) {
                    $missingVars = $this->getMissingTemplateVars($headers, $nonStandardVars);
                    if (!empty($missingVars)) {
                        throw ValidationException::withMessages([
                            'template_id' => ["File {$originalName} is missing headers required by template: " . implode(', ', $missingVars)]
                        ]);
                    }
                }
                
                // Count contacts in the file
                $contactCount = $this->countContactsInFile($tempPath, $extension);
                
                // Clean up temp file
                @unlink($tempPath);

                // Add file data to campaign
                $fileData = [
                    'name' => pathinfo($originalName, PATHINFO_FILENAME),
                    'original_filename' => $originalName,
                    'type' => $extension,
                    'mime_type' => $mimeType,
                    'size' => $size,
                    'content' => $base64Content, // Store file content as base64
                    'headers' => $headers, // Store detected headers
                    'total_contacts' => $contactCount,
                    'imported_count' => 0,
                    'error_message' => null,
                    'user_id' => auth()->id(),
                ];

                // Add file to campaign
                $fileId = $campagne->addContactFile($fileData);
                $fileIdsAdded[] = $fileId;

                Log::info("Successfully processed file: {$originalName}, Found {$contactCount} contacts");
            } catch (ValidationException $e) {
                // Rethrow validation exceptions
                throw $e;
            } catch (\Exception $e) {
                Log::error('Error processing contact file: ' . $e->getMessage(), [
                    'file' => $file->getClientOriginalName(),
                    'exception' => $e
                ]);

                // Still add the file but with error info
                $fileData = [
                    'name' => pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
                    'original_filename' => $file->getClientOriginalName(),
                    'type' => strtolower($file->getClientOriginalExtension()),
                    'mime_type' => $file->getMimeType(),
                    'size' => $file->getSize(),
                    'content' => base64_encode(file_get_contents($file->getRealPath())),
                    'headers' => [],
                    'total_contacts' => 0,
                    'imported_count' => 0,
                    'error_message' => $e->getMessage(),
                    'user_id' => auth()->id(),
                ];

                $fileId = $campagne->addContactFile($fileData);
                $fileIdsAdded[] = $fileId;
            }
        }

        return $fileIdsAdded;
    }

    /**
     * Extract headers from a file
     */
    protected function getFileHeaders($filePath, $extension)
    {
        // For Excel files
        if (in_array(strtolower($extension), ['xlsx', 'xls'])) {
            $spreadsheet = IOFactory::load($filePath);
            $worksheet = $spreadsheet->getActiveSheet();
            $headers = [];
            
            // Get the first row as headers
            $headerRow = $worksheet->getRowIterator(1)->current();
            $cellIterator = $headerRow->getCellIterator();
            $cellIterator->setIterateOnlyExistingCells(true);
            
            foreach ($cellIterator as $cell) {
                $headers[] = trim($cell->getValue());
            }
            
            return $headers;
        } 
        // For CSV files
        else {
            $csv = Reader::createFromPath($filePath, 'r');
            $csv->setHeaderOffset(0);
            
            // Get headers and clean them
            $headers = array_map('trim', $csv->getHeader());
            return $headers;
        }
    }

    /**
     * Check if file headers include a phone number column
     */
    protected function fileHasPhoneNumberColumn(array $headers)
    {
        $phoneHeaders = ['phone_number'];
        
        foreach ($headers as $header) {
            $normalizedHeader = strtolower(trim($header));
            if (in_array($normalizedHeader, $phoneHeaders)) {
                return true;
            }
        }
        
        return false;
    }

    /**
     * Get missing template variables from file headers
     */
    protected function getMissingTemplateVars(array $headers, array $requiredVars)
    {
        $missingVars = [];
        
        foreach ($requiredVars as $var) {
            $found = false;
            foreach ($headers as $header) {
                $normalizedHeader = strtolower(trim($header));
                if ($normalizedHeader === strtolower($var)) {
                    $found = true;
                    break;
                }
            }
            
            if (!$found) {
                $missingVars[] = $var;
            }
        }
        
        return $missingVars;
    }

    /**
     * Count the number of contacts in a file without importing them
     */
    private function countContactsInFile($filePath, $extension)
    {
        try {
            // For Excel files
            if (in_array(strtolower($extension), ['xlsx', 'xls'])) {
                $spreadsheet = IOFactory::load($filePath);
                $worksheet = $spreadsheet->getActiveSheet();
                
                // Number of rows minus the header row
                return max(0, $worksheet->getHighestRow() - 1);
            } 
            // For CSV files
            else {
                $csv = Reader::createFromPath($filePath, 'r');
                $csv->setHeaderOffset(0);
                
                return iterator_count($csv->getRecords());
            }
        } catch (\Exception $e) {
            Log::error('Error counting contacts in file: ' . $e->getMessage(), [
                'file' => $filePath,
                'exception' => $e
            ]);
            return 0;
        }
    }

    /**
     * Add a single contact from provided data
     */
    protected function addContactFromData(Campagne $campagne, array $contactData)
    {
        // Ensure phone number is provided
        if (empty($contactData['phone_number'])) {
            throw ValidationException::withMessages([
                'contact_files' => ['Phone number is required for adding a contact.']
            ]);
        }

        // Check if contact exists or create a new one
        $contact = Contact::firstOrCreate(
            ['phone_number' => $contactData['phone_number']],
            [
                'full_name' => $contactData['full_name'] ?? null,
                'email' => $contactData['email'] ?? null,
                'address' => $contactData['address'] ?? null,
            ]
        );

        // Attach groups if provided
        if (!empty($contactData['groups'])) {
            $contact->groups()->sync($contactData['groups']);
        }

        // Attach contact to campaign
        $campagne->contacts()->syncWithoutDetaching([$contact->id]);

        return $contact;
    }

    /**
     * Get a contact file from a campaign
     */
    public function getContactFile(Campagne $campagne, int $fileId)
    {
        return $campagne->getContactFile($fileId);
    }

    /**
     * Import contacts from a campaign file - method for explicit importing
     */
    public function importContactsFromCampaignFile(Campagne $campagne, int $fileId, array $groups = [])
    {
        try {
            DB::beginTransaction();
            
            // Get the file data from the campaign
            $fileData = $campagne->getContactFile($fileId);
            
            if (!$fileData || empty($fileData['content'])) {
                throw new \Exception("File not found or has no content");
            }
            
            // Create a temporary file with the content
            $tempPath = tempnam(sys_get_temp_dir(), 'import_');
            file_put_contents($tempPath, base64_decode($fileData['content']));
            
            // Import contacts using ContactImportService
            $importResult = $this->contactImportService->importFromFile($tempPath, null, $groups);
            
            // Clean up
            @unlink($tempPath);
            
            // Update file import count
            $updatedFiles = $campagne->contact_files;
            foreach ($updatedFiles as &$file) {
                if ($file['id'] === $fileId) {
                    $file['imported_count'] = $importResult['imported'] ?? 0;
                    break;
                }
            }
            $campagne->contact_files = $updatedFiles;
            $campagne->save();
            
            // Attach imported contacts to the campaign
            if (!empty($importResult['contact_ids'])) {
                $campagne->contacts()->syncWithoutDetaching($importResult['contact_ids']);
            }
            
            DB::commit();
            
            return [
                'total' => $importResult['total'] ?? 0,
                'imported' => $importResult['imported'] ?? 0,
                'error' => $importResult['error'] ?? null,
                'contact_ids' => $importResult['contact_ids'] ?? [],
            ];
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error importing contacts from campaign file: ' . $e->getMessage(), [
                'campaign_id' => $campagne->id,
                'file_id' => $fileId,
                'exception' => $e
            ]);
            
            throw $e;
        }
    }
}