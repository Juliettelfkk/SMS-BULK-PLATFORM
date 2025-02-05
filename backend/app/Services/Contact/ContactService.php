<?php

namespace App\Services\Contact;

use App\Models\Contact;
use App\Traits\QueryFilterTrait;
use Illuminate\Support\Facades\DB;

class ContactService
{
    use QueryFilterTrait;

    public function getAllContacts($perPage, $search = null, $filters = [])
    {
        $query = Contact::with(['groups'])->orderBy('created_at', 'desc');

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
                'address' => $data['address'] ?? null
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
                'address' => $data['address'] ?? $contact->address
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

    public function importContacts(array $contacts, array $groups = [])
    {
        try {
            DB::beginTransaction();

            $importedContacts = collect();

            foreach ($contacts as $contactData) {
                $contact = Contact::create([
                    'full_name' => $contactData['full_name'] ?? null,
                    'email' => $contactData['email'] ?? null,
                    'phone_number' => $contactData['phone_number'],
                    'address' => $contactData['address'] ?? null
                ]);

                if (!empty($groups)) {
                    $contact->groups()->attach($groups);
                }

                $importedContacts->push($contact);
            }

            DB::commit();
            return $importedContacts;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
}