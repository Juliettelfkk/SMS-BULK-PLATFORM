<?php

namespace App\Exports;

use App\Models\Contact;
use Rap2hpoutre\FastExcel\FastExcel;
use Illuminate\Support\Collection;

class ContactsExport
{
    protected $query;
    
    public function __construct($query = null)
    {
        $this->query = $query ?: Contact::query();
    }
    
    /**
     * Export contacts, optionally filtered by groups
     * 
     * @param string $format
     * @return \Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function export($format = 'xlsx')
    {
        // Get contacts from the query
        $contacts = $this->query->get();
        
        // Get all unique additional field keys across all contacts
        $additionalKeys = $this->getAllAdditionalKeys($contacts);

        // Map the contacts to include all fields (core + additional)
        $mappedContacts = $contacts->map(function ($contact) use ($additionalKeys) {
            $data = [
                'ID' => $contact->id,
                'Full Name' => $contact->full_name,
                'Email' => $contact->email,
                'Phone Number' => $contact->phone_number,
                'Address' => $contact->address,
                'Groups' => $contact->groups->pluck('name')->implode(', '),
                'Created At' => $contact->created_at->format('Y-m-d H:i:s'),
            ];
            
            // Add all additional fields with proper column headers
            if (!empty($contact->additional_data) && is_array($contact->additional_data)) {
                foreach ($additionalKeys as $key) {
                    // Use readable column name (capitalize words, replace underscores with spaces)
                    $columnName = ucwords(str_replace('_', ' ', $key));
                    $data[$columnName] = $contact->additional_data[$key] ?? null;
                }
            }
            
            return $data;
        });

        // Export based on the provided format
        $filename = 'contacts_export_' . date('Y-m-d_His');
        
        if ($format === 'csv') {
            return (new FastExcel($mappedContacts))->download($filename . '.csv');
        }

        // Default to xlsx format
        return (new FastExcel($mappedContacts))->download($filename . '.xlsx');
    }
    
    /**
     * Get all unique additional field keys across all contacts
     */
    protected function getAllAdditionalKeys(Collection $contacts)
    {
        $keys = [];
        
        foreach ($contacts as $contact) {
            if (!empty($contact->additional_data) && is_array($contact->additional_data)) {
                $keys = array_merge($keys, array_keys($contact->additional_data));
            }
        }
        
        return array_unique($keys);
    }
}