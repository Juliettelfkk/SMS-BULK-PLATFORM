<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Analytics\AnalyticsService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AnalyticsController extends Controller
{
    use ApiResponse;

    protected $analyticsService;

    public function __construct(AnalyticsService $analyticsService)
    {
        $this->analyticsService = $analyticsService;
    }

    /**
     * Get campaign statistics
     */
    public function getCampaignStats(): JsonResponse
    {
        try {
            $stats = $this->analyticsService->getCampaignStats();
            return $this->successResponse($stats);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get contact statistics
     */
    public function getContactStats(): JsonResponse
    {
        try {
            $stats = $this->analyticsService->getContactStats();
            return $this->successResponse($stats);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get template statistics
     */
    public function getTemplateStats(): JsonResponse
    {
        try {
            $stats = $this->analyticsService->getTemplateStats();
            return $this->successResponse($stats);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Generate campaign report
     */
    public function generateCampaignReport(Request $request): JsonResponse
    {
        try {
            $filters = $request->only(['startDate', 'endDate', 'status']);
            $report = $this->analyticsService->generateCampaignReport($filters);
            return $this->successResponse($report);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Generate contact report
     */
    public function generateContactReport(Request $request): JsonResponse
    {
        try {
            $filters = $request->only(['startDate', 'endDate', 'group_id']);
            $report = $this->analyticsService->generateContactReport($filters);
            return $this->successResponse($report);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Export campaign report
     */
    public function exportCampaignReport(Request $request): StreamedResponse
    {
        try {
            $filters = $request->only(['startDate', 'endDate', 'status']);
            $csv = $this->analyticsService->exportCampaignReportCSV($filters);
            
            $filename = 'campaign_report_' . date('Y-m-d') . '.csv';
            
            return response()->streamDownload(function () use ($csv) {
                echo $csv;
            }, $filename, [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            ]);
        } catch (\Exception $e) {
            return response()->streamDownload(function () use ($e) {
                echo "Error: " . $e->getMessage();
            }, 'error.txt');
        }
    }

    /**
     * Export contact report
     */
    public function exportContactReport(Request $request): StreamedResponse
    {
        try {
            $filters = $request->only(['startDate', 'endDate', 'group_id']);
            $csv = $this->analyticsService->exportContactReportCSV($filters);
            
            $filename = 'contact_report_' . date('Y-m-d') . '.csv';
            
            return response()->streamDownload(function () use ($csv) {
                echo $csv;
            }, $filename, [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            ]);
        } catch (\Exception $e) {
            return response()->streamDownload(function () use ($e) {
                echo "Error: " . $e->getMessage();
            }, 'error.txt');
        }
    }
}