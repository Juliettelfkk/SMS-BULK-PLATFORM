<?php

namespace App\Http\Controllers\Api;

use PhpOffice\PhpSpreadsheet\IOFactory;
use App\Http\Controllers\Controller;
use App\Exports\BaseExport;
use App\Http\Requests\ImportContactsRequest;
use App\Http\Requests\Contact\StoreContactRequest;
use App\Http\Requests\UpdateContactRequest;
use App\Http\Resources\ContactResource;
use App\Http\Resources\ContactFileResource;
use App\Http\Resources\PaginationResource;
use App\Models\Contact;
use App\Models\ContactFile;
use App\Services\Contact\ContactService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;
use League\Csv\Reader;

class ContactController extends Controller
{
    protected $contactService;

    public function __construct(ContactService $contactService)
    {
        $this->contactService = $contactService;
    }

    /**
     * Return success response
     *
     * @param mixed $data
     * @param string $message
     * @param int $statusCode
     * @return \Illuminate\Http\JsonResponse
     */
    protected function successResponse($data = null, $message = 'Success', $statusCode = 200)
    {
        $response = [
            'success' => true,
            'message' => $message
        ];

        if ($data !== null) {
            $response['data'] = $data;
        }

        return response()->json($response, $statusCode);
    }

    /**
     * Return error response
     *
     * @param string $message
     * @param int $statusCode
     * @param mixed $details
     * @return \Illuminate\Http\JsonResponse
     */
    protected function errorResponse($message = 'Error', $statusCode = 400, $details = null)
    {
        $response = [
            'success' => false,
            'message' => $message
        ];

        if ($details !== null) {
            $response['details'] = $details;
        }

        return response()->json($response, $statusCode);
    }

    public function index(Request $request)
    {
        try {
            $perPage = $request->input('per_page', 10);
            $search = $request->input('search');
            $filters = $request->input('filters', []);
            $format = $request->input('format', null);
            
            if ($format && in_array($format, ['csv', 'xlsx'])) {
                return (new BaseExport())->export(Contact::class, $format);
            }

            $contacts = $this->contactService->getAllContacts($perPage, $search, $filters);

            return new PaginationResource($contacts);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(StoreContactRequest $request)
    {
        try {
            $contact = $this->contactService->createContact($request->validated());
            return $this->successResponse(
                new ContactResource($contact),
                'Contact created successfully',
                201
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function update(UpdateContactRequest $request, Contact $contact)
    {
        try {
            $contact = $this->contactService->updateContact(
                $contact,
                $request->validated()
            );

            return $this->successResponse(
                new ContactResource($contact),
                'Contact updated successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function destroy(Contact $contact)
    {
        try {
            $this->contactService->deleteContact($contact);
            return $this->successResponse(null, 'Contact deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function import(ImportContactsRequest $request)
    {
        try {
            $contacts = $this->contactService->importContacts(
                $request->input('contacts'),
                $request->input('groups', [])
            );

            return $this->successResponse(
                ContactResource::collection($contacts),
                'Contacts imported successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }
    /**
     * Upload a file containing contacts
     */
    public function upload(Request $request)
    {
        try {
            // Log the file information for debugging
            \Log::info('File upload attempt', [
                'original_name' => $request->file('file') ? $request->file('file')->getClientOriginalName() : 'No file',
                'mime_type' => $request->file('file') ? $request->file('file')->getMimeType() : 'No file',
                'extension' => $request->file('file') ? $request->file('file')->getClientOriginalExtension() : 'No file'
            ]);

            // Modified validation to focus on extension rather than mime type
            $validator = \Validator::make($request->all(), [
                'file' => [
                    'required',
                    'file',
                    'max:10240', // 10MB max
                    function ($attribute, $value, $fail) {
                        $extension = strtolower($value->getClientOriginalExtension());
                        $validExtensions = ['csv', 'xlsx', 'xls'];
                        
                        if (!in_array($extension, $validExtensions)) {
                            $fail('The file must be a CSV or Excel file (csv, xlsx, xls).');
                        }
                    }
                ],
                'groups' => 'nullable|array',
                'groups.*' => 'exists:contact_groups,id'
            ]);

            if ($validator->fails()) {
                return $this->errorResponse($validator->errors()->first(), 422);
            }

            $file = $request->file('file');
            $groups = $request->input('groups', []);
            
            // Create a file record first
            try {
                DB::beginTransaction();
                
                // Generate file name
                $fileName = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '-' . time();
                $fileExtension = $file->getClientOriginalExtension();
                
                // Store file for processing
                $tempPath = $file->storeAs('temp', $fileName . '.' . $fileExtension);
                $fullPath = storage_path('app/' . $tempPath);
                
                // Create contact file record
                $contactFile = ContactFile::create([
                    'name' => $fileName,
                    'original_filename' => $file->getClientOriginalName(),
                    'type' => $fileExtension,
                    'size' => $file->getSize(),
                    'user_id' => auth()->id()
                ]);
                
                DB::commit();
                
                // Now directly process the file
                $importedCount = 0;
                $totalRows = 0;
                
                // Process based on file type
                if (in_array(strtolower($fileExtension), ['csv'])) {
                    // For CSV files
                    $csv = Reader::createFromPath($fullPath, 'r');
                    $csv->setHeaderOffset(0);
                    
                    $headers = $csv->getHeader();
                    
                    // Log headers for debugging
                    \Log::info('CSV headers', ['headers' => $headers]);
                    
                    // Normalize headers (lowercase, replace spaces with underscores)
                    $normalizedHeaders = array_map(function($header) {
                        return strtolower(str_replace(' ', '_', trim($header)));
                    }, $headers);
                    
                    // Find phone number column
                    $phoneColumn = null;
                    $phoneColumns = ['phone', 'phone_number', 'telephone', 'mobile', 'cell'];
                    
                    foreach ($normalizedHeaders as $index => $header) {
                        if (in_array($header, $phoneColumns)) {
                            $phoneColumn = $headers[$index];
                            break;
                        }
                    }
                    
                    if (!$phoneColumn) {
                        throw new \Exception('No phone number column found in CSV');
                    }
                    
                    // Process rows
                    foreach ($csv as $row) {
                        $totalRows++;
                        
                        // Skip rows without phone number
                        if (empty($row[$phoneColumn])) {
                            continue;
                        }
                        
                        // Create contact data array
                        $contactData = [
                            'phone_number' => preg_replace('/[^0-9+]/', '', $row[$phoneColumn]),
                            'contact_file_id' => $contactFile->id
                        ];
                        
                        // Map other fields
                        foreach ($headers as $header) {
                            $normalizedHeader = strtolower(str_replace(' ', '_', trim($header)));
                            
                            if ($normalizedHeader === 'name' || $normalizedHeader === 'full_name') {
                                $contactData['full_name'] = $row[$header] ?? null;
                            } else if ($normalizedHeader === 'email') {
                                $contactData['email'] = $row[$header] ?? null;
                            } else if ($normalizedHeader === 'address') {
                                $contactData['address'] = $row[$header] ?? null;
                            }
                        }
                        
                        // Create the contact
                        try {
                            $contact = Contact::create($contactData);
                            
                            // Attach to groups if any
                            if (!empty($groups)) {
                                $contact->groups()->attach($groups);
                            }
                            
                            $importedCount++;
                        } catch (\Exception $e) {
                            \Log::error('Error creating contact: ' . $e->getMessage(), [
                                'data' => $contactData
                            ]);
                            // Continue with next contact
                        }
                    }
                } else {
                    // For Excel files (xlsx, xls)
                    $spreadsheet = IOFactory::load($fullPath);
                    $worksheet = $spreadsheet->getActiveSheet();
                    $rows = $worksheet->toArray();
                    
                    // Get headers from first row
                    $headers = array_shift($rows);
                    
                    // Log headers for debugging
                    \Log::info('Excel headers', ['headers' => $headers]);
                    
                    // Normalize headers (lowercase, replace spaces with underscores)
                    $normalizedHeaders = array_map(function($header) {
                        return strtolower(str_replace(' ', '_', trim($header)));
                    }, $headers);
                    
                    // Find phone number column
                    $phoneColumnIndex = null;
                    $phoneColumns = ['phone', 'phone_number', 'telephone', 'mobile', 'cell'];
                    
                    foreach ($normalizedHeaders as $index => $header) {
                        if (in_array($header, $phoneColumns)) {
                            $phoneColumnIndex = $index;
                            break;
                        }
                    }
                    
                    if ($phoneColumnIndex === null) {
                        throw new \Exception('No phone number column found in Excel file');
                    }
                    
                    // Process rows
                    foreach ($rows as $row) {
                        $totalRows++;
                        
                        // Skip rows without phone number
                        if (empty($row[$phoneColumnIndex])) {
                            continue;
                        }
                        
                        // Create contact data array
                        $contactData = [
                            'phone_number' => preg_replace('/[^0-9+]/', '', $row[$phoneColumnIndex]),
                            'contact_file_id' => $contactFile->id
                        ];
                        
                        // Map other fields
                        foreach ($headers as $index => $header) {
                            $normalizedHeader = strtolower(str_replace(' ', '_', trim($header)));
                            
                            if ($normalizedHeader === 'name' || $normalizedHeader === 'full_name') {
                                $contactData['full_name'] = $row[$index] ?? null;
                            } else if ($normalizedHeader === 'email') {
                                $contactData['email'] = $row[$index] ?? null;
                            } else if ($normalizedHeader === 'address') {
                                $contactData['address'] = $row[$index] ?? null;
                            }
                        }
                        
                        // Create the contact
                        try {
                            $contact = Contact::create($contactData);
                            
                            // Attach to groups if any
                            if (!empty($groups)) {
                                $contact->groups()->attach($groups);
                            }
                            
                            $importedCount++;
                        } catch (\Exception $e) {
                            \Log::error('Error creating contact: ' . $e->getMessage(), [
                                'data' => $contactData
                            ]);
                            // Continue with next contact
                        }
                    }
                }
                
                // Update file record with import stats
                $contactFile->total_contacts = $totalRows;
                $contactFile->imported_count = $importedCount;
                $contactFile->save();
                
                // Clean up
                @unlink($fullPath);
                
                return $this->successResponse(
                    new ContactFileResource($contactFile),
                    'File uploaded successfully and ' . $importedCount . ' contacts created',
                    201
                );
                
            } catch (\Exception $e) {
                DB::rollBack();
                
                // If we have a contact file already created
                if (isset($contactFile) && $contactFile->exists) {
                    $contactFile->error_message = $e->getMessage();
                    $contactFile->save();
                }
                
                throw $e;
            }
            
        } catch (\Exception $e) {
            // Enhanced error logging
            \Log::error('File upload error: ' . $e->getMessage(), [
                'file' => $request->file('file') ? $request->file('file')->getClientOriginalName() : 'No file',
                'trace' => $e->getTraceAsString()
            ]);
            
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    /**
     * Get list of contact files
     */
    public function files(Request $request)
    {
        try {
            $perPage = $request->input('per_page', 10);
            $search = $request->input('search');
            $filters = $request->input('filters', []);

            $files = $this->contactService->getAllContactFiles($perPage, $search, $filters);

            return new PaginationResource($files, ContactFileResource::class);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get a specific contact file
     */
    public function getFile($id)
    {
        try {
            $file = $this->contactService->getContactFile($id);
            return $this->successResponse(
                new ContactFileResource($file),
                'Contact file retrieved successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 404);
        }
    }

    /**
     * Download contacts from a file as CSV
     */
    public function download($id)
    {
        try {
            $file = $this->contactService->getContactFile($id);
            $contacts = $this->contactService->getContactsByFileId($id);

            $headers = [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="' . $file->original_filename . '"',
            ];

            $callback = function () use ($contacts) {
                $handle = fopen('php://output', 'w');
                
                // Add CSV header row
                fputcsv($handle, ['ID', 'Name', 'Email', 'Phone Number', 'Address']);
                
                // Add data rows
                foreach ($contacts as $contact) {
                    fputcsv($handle, [
                        $contact->id,
                        $contact->full_name,
                        $contact->email,
                        $contact->phone_number,
                        $contact->address
                    ]);
                }
                
                fclose($handle);
            };

            return new StreamedResponse($callback, 200, $headers);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 404);
        }
    }

    /**
     * Get contacts from a specific file
     */
    public function contactsFromFile($id, Request $request)
    {
        try {
            $perPage = $request->input('per_page', 10);
            $contacts = $this->contactService->getContactsByFileId($id, $perPage);
            
            return new PaginationResource($contacts, ContactResource::class);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 404);
        }
    }
}