<?php

namespace App\Services\Contact;

use App\Models\Contact;
use App\Models\ContactGroup;
use Illuminate\Support\Facades\Log;
use PhpOffice\PhpSpreadsheet\IOFactory;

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
            $phoneColIndex = $this->findColumnIndex($headers, ['phone', 'phone_number', 'mobile', 'telephone', 'tel']);
            if ($phoneColIndex === null) {
                return [
                    'total' => count($rows),
                    'imported' => 0,
                    'error' => 'Phone number column not found in headers',
                    'contact_ids' => []
                ];
            }
            
            // Find other column indices
            $nameColIndex = $this->findColumnIndex($headers, ['name', 'full_name', 'fullname', 'contact_name']);
            $emailColIndex = $this->findColumnIndex($headers, ['email', 'e-mail', 'mail']);
            $addressColIndex = $this->findColumnIndex($headers, ['address', 'street', 'location']);
            
            // Process rows
            $importedContactIds = [];
            $importedCount = 0;
            
            foreach ($rows as $row) {
                if (empty($row[$phoneColIndex])) {
                    continue; // Skip rows without phone number
                }
                
                // Normalize phone number
                $phoneNumber = $this->normalizePhoneNumber($row[$phoneColIndex]);
                if (empty($phoneNumber)) {
                    continue; // Skip invalid phone numbers
                }
                
                // Create or update contact
                $contact = Contact::firstOrCreate(
                    ['phone_number' => $phoneNumber],
                    [
                        'full_name' => $nameColIndex !== null ? $row[$nameColIndex] : null,
                        'email' => $emailColIndex !== null ? $row[$emailColIndex] : null,
                        'address' => $addressColIndex !== null ? $row[$addressColIndex] : null,
                        'contact_file_id' => $contactFileId
                    ]
                );
                
                // Attach to groups if provided
                if (!empty($groupIds) && $contact) {
                    $contact->groups()->syncWithoutDetaching($groupIds);
                }
                
                $importedContactIds[] = $contact->id;
                $importedCount++;
            }
            
            return [
                'total' => count($rows),
                'imported' => $importedCount,
                'error' => null,
                'contact_ids' => $importedContactIds
            ];
            
        } catch (\Exception $e) {
            Log::error('Error importing contacts: ' . $e->getMessage(), [
                'file' => $filePath,
                'exception' => $e
            ]);
            
            return [
                'total' => 0,
                'imported' => 0,
                'error' => $e->getMessage(),
                'contact_ids' => []
            ];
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
            $index = array_search(strtolower($name), array_map('strtolower', $headers));
            if ($index !== false) {
                return $index;
            }
        }
        
        return null;
    }
    
    /**
     * Normalize a phone number
     * 
     * @param string $phoneNumber
     * @return string
     */
    private function normalizePhoneNumber(string $phoneNumber)
    {
        // Remove all non-digit characters
        $phoneNumber = preg_replace('/[^0-9+]/', '', $phoneNumber);
        
        // Remove leading zeros if it has a country code
        if (strpos($phoneNumber, '+') === 0) {
            $phoneNumber = preg_replace('/^(\+\d{1,3})0+/', '$1', $phoneNumber);
        }
        
        return $phoneNumber;
    }
}