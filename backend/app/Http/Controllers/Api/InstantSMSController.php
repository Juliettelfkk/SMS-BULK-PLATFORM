<?php

use App\Http\Controllers\Controller;
use App\Services\instantSMS\InstantSMSService as InstantSMSInstantSMSService;
use App\Services\InstantSMSService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class InstantSMSController extends Controller
{
    protected $instantSMSService;

    /**
     * Constructor
     *
     * @param InstantSMSService $instantSMSService
     */
    public function __construct(InstantSMSInstantSMSService $instantSMSService)
    {
        $this->instantSMSService = $instantSMSService;
    }


    public function index(Request $request)
    {
        $messages = $this->instantSMSService->getAllInstantSMS();

        return response()->json([
            'success' => true,
            'data' => $messages
        ]);
    }

    /**
     * Store a newly created SMS message in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'message' => 'required|string',
            'groups' => 'array',
            'groups.*' => 'exists:contact_groups,id',
            'contacts' => 'array',
            'contacts.*' => 'exists:contacts,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $sms = $this->instantSMSService->create($request->all());

            return response()->json([
                'success' => true,
                'message' => 'SMS created successfully',
                'data' => $sms
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified SMS.
     *
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function show($id)
    {
        try {
            $sms = $this->instantSMSService->getInstantSMS($id);

            return response()->json([
                'success' => true,
                'data' => $sms
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Update the specified SMS in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'message' => 'string',
            'groups' => 'array',
            'groups.*' => 'exists:contact_groups,id',
            'contacts' => 'array',
            'contacts.*' => 'exists:contacts,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $sms = $this->instantSMSService->update($id, $request->all());

            return response()->json([
                'success' => true,
                'message' => 'SMS updated successfully',
                'data' => $sms
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], $e->getMessage() === 'Cannot update SMS that has already been processed' ? 422 : 500);
        }
    }

    /**
     * Remove the specified SMS from storage.
     *
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy($id)
    {
        try {
            $this->instantSMSService->delete($id);

            return response()->json([
                'success' => true,
                'message' => 'SMS deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], $e->getMessage() === 'Cannot delete SMS that has already been processed' ? 422 : 500);
        }
    }

    /**
     * Get dashboard statistics for SMS.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function stats()
    {
        $stats = $this->instantSMSService->getStats();

        return response()->json([
            'success' => true,
            'data' => $stats
        ]);
    }
}
