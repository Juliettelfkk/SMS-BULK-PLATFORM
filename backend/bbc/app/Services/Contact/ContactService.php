<?php

namespace App\Services\Contact;

use App\Models\Contact;
use App\Models\ContactFile;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Http\UploadedFile;
use App\Imports\ContactsImport;

class ContactService
{
    public function getAllContacts($perPage = 10, $search = null, $filters = [])
    {
        $query = Contact::with('groups')->orderBy('created_at', 'desc');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone_number', 'like', "%{$search}%");
            });
        }

        $this->applyFilters($query, $filters);
        return $query->paginate($perPage);
    }

    public function createContact(array $data)
    {
        try {
            DB::beginTransaction();

            $contact = Contact::create([
                'full_name' => $data['full_name'] ?? null,
                'email' => $data['email'] ?? null,
                'phone_number' => $data['phone_number'],
                'address' => $data['address'] ?? null,
                'contact_file_id' => $data['contact_file_id'] ?? null
            ]);

            if (!empty($data['groups'])) {
                $contact->groups()->attach($data['groups']);
            }

            DB::commit();
            return $contact->load('groups');
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function updateContact(Contact $contact, array $data)
    {
        try {
            DB::beginTransaction();

            $contact->update([
                'full_name' => $data['full_name'] ?? $contact->full_name,
                'email' => $data['email'] ?? $contact->email,
                'phone_number' => $data['phone_number'] ?? $contact->phone_number,
                'address' => $data['address'] ?? $contact->address,
                'contact_file_id' => $data['contact_file_id'] ?? $contact->contact_file_id
            ]);

            if (isset($data['groups'])) {
                $contact->groups()->sync($data['groups']);
            }

            DB::commit();
            return $contact->fresh(['groups']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function deleteContact(Contact $contact)
    {
        return $contact->delete();
    }

    public function importContacts(array $contacts, array $groups = [], $contactFileId = null)
    {
        try {
            DB::beginTransaction();

            $importedContacts = collect();

            foreach ($contacts as $contactData) {
                $contact = Contact::create([
                    'full_name' => $contactData['full_name'] ?? null,
                    'email' => $contactData['email'] ?? null,
                    'phone_number' => $contactData['phone_number'],
                    'address' => $contactData['address'] ?? null,
                    'contact_file_id' => $contactFileId
                ]);

                if (!empty($groups)) {
                    $contact->groups()->attach($groups);
                }

                $importedContacts->push($contact);
            }

            // If we have a contact file ID, update its imported count
            if ($contactFileId) {
                $contactFile = ContactFile::find($contactFileId);
                if ($contactFile) {
                    $contactFile->imported_count = $importedContacts->count();
                    $contactFile->save();
                }
            }

            DB::commit();
            return $importedContacts;
        } catch (\Exception $e) {
            DB::rollBack();
            
            // Update file status if there's an error
            if ($contactFileId) {
                $contactFile = ContactFile::find($contactFileId);
                if ($contactFile) {
                    $contactFile->error_message = $e->getMessage();
                    $contactFile->save();
                }
            }
            
            throw $e;
        }
    }
    
    /**
     * Process an uploaded contact file
     */
    public function processContactFile(UploadedFile $file, array $groups = [])
    {
        try {
            // Log file processing
            Log::info('Processing contact file', [
                'original_name' => $file->getClientOriginalName(),
                'size' => $file->getSize(),
                'extension' => $file->getClientOriginalExtension()
            ]);
            
            DB::beginTransaction();
            
            // Create contact file record
            $fileName = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '-' . time();
            $fileExtension = $file->getClientOriginalExtension();
            
            $contactFile = ContactFile::create([
                'name' => $fileName,
                'original_filename' => $file->getClientOriginalName(),
                'type' => $fileExtension,
                'size' => $file->getSize(),
                'user_id' => Auth::id()
            ]);
            
            // Store file temporarily
            $tempPath = $file->storeAs('temp', $fileName . '.' . $fileExtension);
            $fullPath = storage_path('app/' . $tempPath);
            
            // Process the file with our custom importer
            $import = new ContactsImport($contactFile->id, $groups);
            
            // Create the file entry first
            DB::commit();
            
            try {
                // Then process the import (which has its own transaction)
                $result = $import->import($fullPath);
                
                // Update the contact file record
                $contactFile->total_contacts = $import->getRowCount();
                $contactFile->imported_count = $import->getImportedCount();
                $contactFile->save();
                
                Log::info('File import completed', [
                    'file_id' => $contactFile->id,
                    'total' => $contactFile->total_contacts,
                    'imported' => $contactFile->imported_count
                ]);
            } catch (\Exception $e) {
                // Catch import errors but keep the file record
                Log::error('Error during import: ' . $e->getMessage(), [
                    'file_id' => $contactFile->id,
                    'trace' => $e->getTraceAsString()
                ]);
                
                $contactFile->error_message = $e->getMessage();
                $contactFile->save();
            }
            
            // Delete temporary file
            @unlink($fullPath);
            
            return $contactFile;
        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Contact file processing error: ' . $e->getMessage(), [
                'file' => $file->getClientOriginalName(),
                'trace' => $e->getTraceAsString()
            ]);
            
            throw $e;
        }
    }

    /**
     * Get all contact files
     */
    public function getAllContactFiles($perPage = 10, $search = null, $filters = [])
    {
        $query = ContactFile::orderBy('created_at', 'desc');
        
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                   ->orWhere('original_filename', 'like', "%{$search}%");
            });
        }
        
        // Apply filters if needed
        
        return $query->paginate($perPage);
    }

    /**
     * Get a contact file by ID
     */
    public function getContactFile($id)
    {
        return ContactFile::findOrFail($id);
    }

    /**
     * Get all contacts from a specific file
     */
    public function getContactsByFileId($fileId, $perPage = null)
    {
        $query = Contact::where('contact_file_id', $fileId);
        
        if ($perPage) {
            return $query->paginate($perPage);
        }
        
        return $query->get();
    }

    /**
     * Apply filters to the contact query
     */
    protected function applyFilters(Builder $query, array $filters)
    {
        foreach ($filters as $filter) {
            if (isset($filter['field']) && isset($filter['value'])) {
                $field = $filter['field'];
                $value = $filter['value'];
                $operator = $filter['operator'] ?? '=';

                if ($field === 'group') {
                    $query->whereHas('groups', function ($q) use ($value) {
                        $q->where('contact_groups.id', $value);
                    });
                } elseif (in_array($field, ['full_name', 'email', 'phone_number', 'address'])) {
                    if ($operator === 'contains') {
                        $query->where($field, 'like', "%{$value}%");
                    } else {
                        $query->where($field, $operator, $value);
                    }
                }
            }
        }
    }
}