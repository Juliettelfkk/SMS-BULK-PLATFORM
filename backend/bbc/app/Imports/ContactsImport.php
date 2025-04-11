<?php

namespace App\Imports;

use App\Models\Contact;
use League\Csv\Reader;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\IOFactory;

class ContactsImport
{
    protected $contactFileId;
    protected $groups;
    protected $rowCount = 0;
    protected $importedCount = 0;
    
    // Core fields that map directly to contact columns
    protected $coreFields = [
        'full_name',
        'email',
        'phone_number',
        'address'
    ];

    /**
     * @param int $contactFileId
     * @param array $groups
     */
    public function __construct($contactFileId, array $groups = [])
    {
        $this->contactFileId = $contactFileId;
        $this->groups = $groups;
        
        Log::info("Initializing contacts import", [
            'file_id' => $contactFileId,
            'groups' => $groups
        ]);
    }
    
    /**
     * Import contacts from the provided file
     *
     * @param string $filePath
     * @return array
     */
    public function import($filePath)
    {
        try {
            DB::beginTransaction();
            
            $fileExtension = pathinfo($filePath, PATHINFO_EXTENSION);
            
            if (in_array(strtolower($fileExtension), ['xlsx', 'xls'])) {
                return $this->importExcel($filePath);
            } else {
                // Default to CSV
                return $this->importCsv($filePath);
            }
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Error importing contacts: " . $e->getMessage(), [
                'exception' => $e,
                'file_id' => $this->contactFileId,
                'trace' => $e->getTraceAsString()
            ]);
            throw $e;
        }
    }
    
    /**
     * Import contacts from a CSV file
     */
    protected function importCsv($filePath)
    {
        // Create CSV reader
        $csv = Reader::createFromPath($filePath, 'r');
        $csv->setHeaderOffset(0); // First row as header
        
        // Get CSV headers and normalize them
        $headers = $this->normalizeHeaders($csv->getHeader());
        
        Log::info("Found headers in CSV file", ['headers' => $headers]);
        
        // Check if phone_number header exists
        if (!in_array('phone_number', $headers)) {
            Log::error("Missing required 'phone_number' header in CSV", ['headers' => $headers]);
            throw new \Exception("CSV file must contain a 'phone number' column");
        }
        
        // Process records
        foreach ($csv as $row) {
            $this->processRow($row, $headers);
        }
        
        DB::commit();
        
        return [
            'total' => $this->rowCount,
            'imported' => $this->importedCount
        ];
    }
    
    /**
     * Import contacts from an Excel file
     */
    protected function importExcel($filePath)
    {
        // Load Excel file
        $spreadsheet = IOFactory::load($filePath);
        $worksheet = $spreadsheet->getActiveSheet();
        
        // Get headers from first row
        $headerRow = $worksheet->getRowIterator(1)->current();
        $cellIterator = $headerRow->getCellIterator();
        $cellIterator->setIterateOnlyExistingCells(false);
        
        $headers = [];
        foreach ($cellIterator as $cell) {
            $headers[] = $cell->getValue();
        }
        
        $headers = $this->normalizeHeaders($headers);
        
        Log::info("Found headers in Excel file", ['headers' => $headers]);
        
        // Check if phone_number header exists
        if (!in_array('phone_number', $headers)) {
            Log::error("Missing required 'phone_number' header in Excel", ['headers' => $headers]);
            throw new \Exception("Excel file must contain a 'phone number' column");
        }
        
        // Process data rows (starting from row 2)
        $rowIterator = $worksheet->getRowIterator(2);
        foreach ($rowIterator as $row) {
            $cellIterator = $row->getCellIterator();
            $cellIterator->setIterateOnlyExistingCells(false);
            
            $rowData = [];
            $i = 0;
            foreach ($cellIterator as $cell) {
                $rowData[$i] = $cell->getValue();
                $i++;
            }
            
            $this->processRow($rowData, $headers);
        }
        
        DB::commit();
        
        return [
            'total' => $this->rowCount,
            'imported' => $this->importedCount
        ];
    }
    
    /**
     * Process a single row of data
     */
    protected function processRow($row, $headers)
    {
        Log::debug("Processing row", ['row' => $row]);
        
        $this->rowCount++;
        
        // Map each row using headers
        $mappedRow = $this->mapRowWithHeaders($row, $headers);
        
        // Skip rows without phone number
        if (empty($mappedRow['phone_number'])) {
            Log::warning("Skipping row without phone number", ['row' => $mappedRow]);
            return;
        }
        
        $this->importedCount++;
        
        // Extract core fields
        $contactData = array_intersect_key($mappedRow, array_flip($this->coreFields));
        $contactData['contact_file_id'] = $this->contactFileId;
        
        // Extract additional fields (those not in core fields)
        $additionalData = array_diff_key($mappedRow, array_flip($this->coreFields));
        
        if (!empty($additionalData)) {
            $contactData['additional_data'] = $additionalData;
        }
        
        try {
            // Try to find existing contact by phone number to avoid duplicates
            $existingContact = Contact::where('phone_number', $contactData['phone_number'])->first();
            
            if ($existingContact) {
                // Update existing contact with new data
                Log::info("Updating existing contact", [
                    'contact_id' => $existingContact->id,
                    'phone_number' => $contactData['phone_number']
                ]);
                
                $existingContact->update($contactData);
                $contact = $existingContact;
            } else {
                // Create new contact
                Log::info("Creating new contact", [
                    'phone_number' => $contactData['phone_number'],
                    'data' => $contactData
                ]);
                
                $contact = Contact::create($contactData);
                
                if (!$contact) {
                    Log::error("Failed to create contact", [
                        'phone_number' => $contactData['phone_number'],
                        'data' => $contactData
                    ]);
                }
            }
            
            // Attach contact to groups if any
            if ($contact && !empty($this->groups)) {
                $contact->groups()->syncWithoutDetaching($this->groups);
            }
        } catch (\Exception $e) {
            Log::error("Error processing contact: " . $e->getMessage(), [
                'phone_number' => $contactData['phone_number'] ?? 'unknown',
                'data' => $contactData,
                'trace' => $e->getTraceAsString()
            ]);
            // Continue processing other rows even if one fails
        }
    }
    
    /**
     * Normalize CSV headers (trim, lowercase, replace spaces with underscores)
     */
    protected function normalizeHeaders(array $headers)
    {
        return array_map(function ($header) {
            if (!is_string($header)) {
                $header = (string) $header;
            }
            
            // Remove any BOM or invisible characters
            $header = preg_replace('/[\x00-\x1F\x80-\xFF]/', '', $header);
            
            // Trim, lowercase, replace spaces and special chars with underscores
            $header = str_replace([' ', '-', '.'], '_', strtolower(trim($header)));
            
            // Handle common variations of required fields
            if (in_array($header, ['phone', 'telephone', 'tel', 'mobile', 'cell', 'cellphone', 'mobile_number', 'telephone_number'])) {
                return 'phone_number';
            }
            
            if (in_array($header, ['name', 'customer_name', 'contact_name', 'contact'])) {
                return 'full_name';
            }
            
            return $header;
        }, $headers);
    }
    
    /**
     * Map a CSV row using normalized headers
     */
    protected function mapRowWithHeaders(array $row, array $headers)
    {
        $result = [];
        
        // Loop through each cell in the row using the position to get the header
        foreach ($row as $index => $value) {
            if (isset($headers[$index])) {
                $header = $headers[$index];
                
                // Skip empty cells
                if (empty($value) && $value !== '0') {
                    continue;
                }
                
                // Always store phone_number
                if ($header === 'phone_number') {
                    // Clean phone number (remove spaces, brackets, etc.)
                    $result[$header] = preg_replace('/[^0-9+]/', '', $value);
                } 
                // Special handling for specific fields if needed
                else if ($header === 'email') {
                    $result[$header] = filter_var(trim($value), FILTER_SANITIZE_EMAIL);
                }
                // Store all other values
                else {
                    $result[$header] = trim($value);
                }
            }
        }
        
        return $result;
    }
    
    /**
     * Get total row count
     * 
     * @return int
     */
    public function getRowCount()
    {
        return $this->rowCount;
    }
    
    /**
     * Get imported count
     * 
     * @return int
     */
    public function getImportedCount()
    {
        return $this->importedCount;
    }
}