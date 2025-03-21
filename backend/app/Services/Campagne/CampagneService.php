<?php

namespace App\Services\Campagne;

use App\Models\Campagne;
use App\Models\Contact;
use App\Models\ContactGroup;
use App\Traits\QueryFilterTrait;
use App\Services\Contact\ContactImportService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CampagneService
{
    use QueryFilterTrait;

    protected $contactImportService;

    public function __construct(ContactImportService $contactImportService)
    {
        $this->contactImportService = $contactImportService;
    }

    public function getAllCampagnes($perPage, $search = null, $filters = [])
    {
        $query = Campagne::with(['template', 'contacts', 'creator', 'type'])
            ->orderBy('created_at', 'desc');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $this->applyFilters($query, $filters);
        return $query->paginate($perPage);
    }

    public function getCampagne(Campagne $campagne)
    {
        return $campagne->load(['template', 'contacts', 'creator', 'type']);
    }

    public function createCampagne(array $data)
    {
        try {
            DB::beginTransaction();

            $campagne = Campagne::create([
                'name' => $data['name'],
                'description' => $data['description'] ?? null,
                'template_id' => $data['template_id'] ?? null,
                'type_id' => $data['type_id'] ?? null,
                'status' => $data['status'] ?? 'inactive',
                'execution_status' => 'draft',
                'scheduled_at' => $data['scheduled_at'] ?? null,
                'schedule_type' => $data['schedule_type'] ?? 'date',
                'cron_expression' => $data['cron_expression'] ?? null,
                'contact_files' => [],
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

            // Process uploaded contact files
            if (!empty($data['contact_files'])) {
                $this->processContactFiles($campagne, $data['contact_files']);
            }

            // Add a single contact if data is provided
            if (!empty($data['contact_data'])) {
                $this->addContactFromData($campagne, $data['contact_data']);
            }

            DB::commit();
            return $campagne->fresh(['template', 'contacts', 'creator', 'type']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function updateCampagne(Campagne $campagne, array $data)
    {
        try {
            DB::beginTransaction();

            $campagne->update([
                'name' => $data['name'] ?? $campagne->name,
                'description' => $data['description'] ?? $campagne->description,
                'template_id' => $data['template_id'] ?? $campagne->template_id,
                'type_id' => $data['type_id'] ?? $campagne->type_id,
                'status' => $data['status'] ?? $campagne->status,
                'scheduled_at' => $data['scheduled_at'] ?? $campagne->scheduled_at,
                'schedule_type' => $data['schedule_type'] ?? $campagne->schedule_type,
                'cron_expression' => $data['cron_expression'] ?? $campagne->cron_expression,
            ]);

            // Update contacts if provided
            if (isset($data['contacts'])) {
                $campagne->contacts()->sync($data['contacts']);
            }

            // Update contact groups if provided
            if (isset($data['contact_groups'])) {
                $this->attachContactGroups($campagne, $data['contact_groups'], true);
            }

            // Process uploaded contact files
            if (!empty($data['contact_files'])) {
                $this->processContactFiles($campagne, $data['contact_files']);
            }

            // Add a single contact if data is provided
            if (!empty($data['contact_data'])) {
                $this->addContactFromData($campagne, $data['contact_data']);
            }

            DB::commit();
            return $campagne->fresh(['template', 'contacts', 'creator', 'type']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }


    // public function toggleStatus(Campagne $campagne)
    // {
    //     $campagne->status = $campagne->status === 'active' ? 'inactive' : 'active';
    //     return $campagne->save();
    // }


    public function deleteCampagne(Campagne $campagne)
    {
        return $campagne->delete();
    }

    /**
     * Get campaign statistics
     */
    public function getCampaignStats(Campagne $campagne)
    {
        $totalContacts = $campagne->contacts()->count();
        $deliveredCount = $campagne->campaignRecipients()->where('execution_status', 'delivered')->count();
        $failedCount = $campagne->campaignRecipients()->where('execution_status', 'failed')->count();
        $pendingCount = $campagne->campaignRecipients()->where('execution_status', 'pending')->count();

        // Calculate delivery rate
        $deliveryRate = $totalContacts > 0 ? round(($deliveredCount / $totalContacts) * 100, 2) : 0;

        return [
            'total_contacts' => $totalContacts,
            'delivered' => $deliveredCount,
            'failed' => $failedCount,
            'pending' => $pendingCount,
            'delivery_rate' => $deliveryRate,
            'execution_status' => $campagne->execution_status,
            'scheduled_at' => $campagne->scheduled_at,
            'schedule_type' => $campagne->schedule_type,
            'cron_expression' => $campagne->cron_expression,
            'files_count' => count($campagne->contact_files ?? []),
        ];
    }

    /**
     * Get campaign recipients with pagination and filtering
     */
    public function getCampaignRecipients(Campagne $campagne, $perPage = 50, $status = null)
    {
        $query = $campagne->campaignRecipients()
            ->with('contact')
            ->orderBy('created_at', 'desc');

        if ($status) {
            $query->where('status', $status);
        }

        return $query->paginate($perPage);
    }

    /**
     * Process and attach contact groups
     */
    protected function attachContactGroups(Campagne $campagne, array $groupIds, $sync = false)
    {
        $contactIds = ContactGroup::whereIn('id', $groupIds)
            ->with('contacts')
            ->get()
            ->pluck('contacts.*.id')
            ->flatten()
            ->unique()
            ->toArray();

        if ($sync) {
            $campagne->contacts()->sync($contactIds);
        } else {
            $campagne->contacts()->attach($contactIds);
        }
    }

    /**
     * Process contact files and store in campaign as blobs
     */
    protected function processContactFiles(Campagne $campagne, array $files)
    {
        // Track processed filenames to avoid duplicates
        $processedFilenames = [];

        foreach ($files as $file) {
            try {
                // Get file information
                $originalName = $file->getClientOriginalName();

                // Skip if we've already processed a file with this name
                if (in_array($originalName, $processedFilenames)) {
                    Log::info("Skipping duplicate file: {$originalName}");
                    continue;
                }

                $processedFilenames[] = $originalName;
                $size = $file->getSize();
                $mimeType = $file->getClientMimeType();
                $extension = $file->getClientOriginalExtension();

                // Read file content as binary data
                $content = file_get_contents($file->getRealPath());
                $base64Content = base64_encode($content);

                // Create temporary file for import processing
                $tempPath = tempnam(sys_get_temp_dir(), 'import_');
                file_put_contents($tempPath, $content);

                // Import contacts from the file
                $importResult = $this->contactImportService->importFromFile($tempPath);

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
                    'total_contacts' => $importResult['total'] ?? 0,
                    'imported_count' => $importResult['imported'] ?? 0,
                    'error_message' => $importResult['error'] ?? null,
                    'user_id' => auth()->id(),
                ];

                // Add file to campaign
                $campagne->addContactFile($fileData);

                // Attach imported contacts to the campaign using syncWithoutDetaching to prevent duplicates
                if (!empty($importResult['contact_ids'])) {
                    $campagne->contacts()->syncWithoutDetaching($importResult['contact_ids']);
                }
            } catch (\Exception $e) {
                Log::error('Error processing contact file: ' . $e->getMessage(), [
                    'file' => $file->getClientOriginalName(),
                    'exception' => $e
                ]);

                // Still add the file but with error info
                $fileData = [
                    'name' => pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
                    'original_filename' => $file->getClientOriginalName(),
                    'type' => $file->getClientOriginalExtension(),
                    'mime_type' => $file->getClientMimeType(),
                    'size' => $file->getSize(),
                    'content' => base64_encode(file_get_contents($file->getRealPath())),
                    'total_contacts' => 0,
                    'imported_count' => 0,
                    'error_message' => $e->getMessage(),
                    'user_id' => auth()->id(),
                ];

                $campagne->addContactFile($fileData);
            }
        }
    }

    public function addContactFile(array $fileData)
    {
        $contactFiles = $this->contact_files ?? [];

        // Generate a unique ID for this file
        $fileData['id'] = count($contactFiles) + 1;
        $fileData['created_at'] = now()->toISOString();

        $contactFiles[] = $fileData;

        $this->contact_files = $contactFiles;
        $this->save();
    }
    /**
     * Add a single contact from provided data
     */
    protected function addContactFromData(Campagne $campagne, array $contactData)
    {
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
}
