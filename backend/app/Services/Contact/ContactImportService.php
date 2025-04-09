<?php

namespace App\Services\Contact;

use App\Models\Contact;
use App\Models\ContactGroup;
use Illuminate\Support\Facades\Log;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Illuminate\Validation\ValidationException;

class ContactImportService
{
    /**
     * Import contacts from a file
     * 
     * @param string $filePath
     * @param int|null $contactFileId
     * @param array $groupIds
     * @return array
     */
    public function importFromFile(string $filePath, ?int $contactFileId = null, array $groupIds = [])
    {
        try {
            $extension = pathinfo($filePath, PATHINFO_EXTENSION);
            
            // Load the spreadsheet file
            $spreadsheet = IOFactory::load($filePath);
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();
            
            // First row should be headers
            $headers = array_shift($rows);
            
            // Find phone number column index
            $phoneColIndex = $this->findColumnIndex($headers, ['phone', 'phone_number', 'mobile', 'telephone', 'tel', 'cell', 'cellphone']);
            if ($phoneColIndex === null) {
                throw ValidationException::withMessages([
                    'contact_files' => ['Phone number column not found in file headers']
                ]);
            }
            
            // Find other column indices
            $nameColIndex = $this->findColumnIndex($headers, ['name', 'full_name', 'fullname', 'contact_name']);
            $emailColIndex = $this->findColumnIndex($headers, ['email', 'e-mail', 'mail']);
            $addressColIndex = $this->findColumnIndex($headers, ['address', 'street', 'location']);
            
            // Process rows
            $importedContactIds = [];
            $importedCount = 0;
            $failedRows = 0;
            
            foreach ($rows as $row) {
                if (empty($row[$phoneColIndex])) {
                    $failedRows++;
                    continue; // Skip rows without phone number
                }
                
                // Normalize phone number
                $phoneNumber = $this->normalizePhoneNumber($row[$phoneColIndex]);
                if (empty($phoneNumber)) {
                    $failedRows++;
                    continue; // Skip invalid phone numbers
                }
                
                // Validate phone number format (must be 12 digits and start with 2137)
                if (!preg_match('/^213[57]\d{8}$/', $phoneNumber)) {
                    $failedRows++;
                    continue; // Skip invalid phone numbers
                }
                
                // Create or update contact
                try {
                    $contact = Contact::firstOrCreate(
                        ['phone_number' => $phoneNumber],
                        [
                            'full_name' => $nameColIndex !== null ? $row[$nameColIndex] : null,
                            'email' => $emailColIndex !== null ? $row[$emailColIndex] : null,
                            'address' => $addressColIndex !== null ? $row[$addressColIndex] : null,
                            'contact_file_id' => $contactFileId
                        ]
                    );
                    
                    // Get additional data from all other columns
                    $additionalData = [];
                    foreach ($headers as $index => $header) {
                        // Skip standard fields already handled
                        if ($index === $phoneColIndex || $index === $nameColIndex || 
                            $index === $emailColIndex || $index === $addressColIndex) {
                            continue;
                        }
                        
                        // Skip empty values
                        if (isset($row[$index]) && $row[$index] !== null && $row[$index] !== '') {
                            $normalizedHeader = $this->normalizeHeaderName($header);
                            $additionalData[$normalizedHeader] = $row[$index];
                        }
                    }
                    
                    // Save additional data if any
                    if (!empty($additionalData)) {
                        $contact->additional_data = $additionalData;
                        $contact->save();
                    }
                    
                    // Attach to groups if provided
                    if (!empty($groupIds) && $contact) {
                        $contact->groups()->syncWithoutDetaching($groupIds);
                    }
                    
                    $importedContactIds[] = $contact->id;
                    $importedCount++;
                } catch (\Exception $e) {
                    Log::error('Error processing contact: ' . $e->getMessage(), [
                        'phone_number' => $phoneNumber ?? 'unknown',
                        'row' => $row,
                        'trace' => $e->getTraceAsString()
                    ]);
                    $failedRows++;
                }
            }
            
            return [
                'total' => count($rows),
                'imported' => $importedCount,
                'failed' => $failedRows,
                'error' => null,
                'contact_ids' => $importedContactIds
            ];
            
        } catch (\Exception $e) {
            Log::error('Error importing contacts: ' . $e->getMessage(), [
                'file' => $filePath,
                'exception' => $e
            ]);
            
            throw $e;
        }
    }
    
    /**
     * Find the index of a column by possible header names
     * 
     * @param array $headers
     * @param array $possibleNames
     * @return int|null
     */
    private function findColumnIndex(array $headers, array $possibleNames)
    {
        foreach ($possibleNames as $name) {
            foreach ($headers as $index => $header) {
                if (!is_string($header)) {
                    $header = (string)$header;
                }
                
                $normalizedHeader = strtolower(trim($header));
                $normalizedName = strtolower(trim($name));
                
                if ($normalizedHeader === $normalizedName || 
                    strpos($normalizedHeader, $normalizedName) !== false) {
                    return $index;
                }
            }
        }
        
        return null;
    }
    
    /**
     * Normalize a phone number to ensure it conforms to the required format
     * 
     * @param string $phoneNumber
     * @return string
     */
    private function normalizePhoneNumber(string $phoneNumber)
    {
        // Remove all non-digit characters
        $phoneNumber = preg_replace('/[^0-9]/', '', $phoneNumber);
        
        // Validate phone number has 12 digits and starts with 2137
        if (strlen($phoneNumber) === 12 && (strpos($phoneNumber, '2137') === 0) || strpos($phoneNumber, '2135') === 0) {
            return $phoneNumber;
        }
        
        // Handle common cases where phone might have country code but missing the required prefix
        if (strlen($phoneNumber) >= 8 && strlen($phoneNumber) <= 15) {
            // If phone has 8-10 digits, assume it's missing the 2137 prefix
            if (strlen($phoneNumber) >= 8 && strlen($phoneNumber) <= 10) {
                $lastDigits = substr($phoneNumber, -8);
                return '2137' . $lastDigits;
            }
        }
        
        // Return original phone if it matches the pattern, otherwise empty string
        return preg_match('/^213[57]\d{8}$/', $phoneNumber) ? $phoneNumber : '';
    }
    
    /**
     * Normalize a header name for use as a variable
     * 
     * @param string $header
     * @return string
     */
    private function normalizeHeaderName($header)
    {
        if (!is_string($header)) {
            $header = (string)$header;
        }
        
        // Remove any invisible characters
        $header = preg_replace('/[\x00-\x1F\x80-\xFF]/', '', $header);
        
        // Replace spaces, dots, and dashes with underscores
        $normalized = str_replace([' ', '.', '-'], '_', strtolower(trim($header)));
        
        // Map common variations of fields
        $mappings = [
            'phone' => 'phone_number',
            'telephone' => 'phone_number',
            'tel' => 'phone_number',
            'mobile' => 'phone_number',
            'cell' => 'phone_number',
            'cellphone' => 'phone_number',
            'name' => 'full_name',
            'contact_name' => 'full_name',
            'mail' => 'email',
        ];
        
        return $mappings[$normalized] ?? $normalized;
    }
}