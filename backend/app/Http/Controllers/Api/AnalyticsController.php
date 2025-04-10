<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Analytics\AnalyticsService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Exports\PDFExportService;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AnalyticsController extends Controller
{
    use ApiResponse;

    protected $analyticsService;
    protected $pdfExportService;


    public function __construct(AnalyticsService $analyticsService, PDFExportService $pdfExportService)
    {
        $this->analyticsService = $analyticsService;
        $this->pdfExportService = $pdfExportService;
    }
/**
     * Generate message report (includes both campaign and instant messages)
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function generateMessageReport(Request $request): JsonResponse
    {
        try {
            $filters = $request->only(['startDate', 'endDate', 'messageType', 'group_id']);
            $report = $this->analyticsService->generateMessageDeliveryReport($filters);
            return $this->successResponse($report['data']);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Export message report
     * 
     * @param Request $request
     * @param string $format Format to export (csv, xlsx, pdf)
     * @return StreamedResponse|JsonResponse
     */
    public function exportMessageReport(Request $request, string $format = 'csv')
    {
        try {
            $filters = $request->only(['startDate', 'endDate', 'messageType', 'group_id']);
            
            switch ($format) {
                case 'csv':
                    $content = $this->analyticsService->exportMessageDeliveryCsv($filters);
                    $contentType = 'text/csv';
                    $filename = 'message_report_' . date('Y-m-d') . '.csv';
                    break;
                    
                case 'xlsx':
                    $content = $this->analyticsService->exportMessageDeliveryXlsx($filters);
                    $contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
                    $filename = 'message_report_' . date('Y-m-d') . '.xlsx';
                    break;
                    
                case 'pdf':
                    // Use PDFExportService for PDF generation
                    $reportData = $this->analyticsService->generateMessageDeliveryReport($filters);
                    $content = $this->pdfExportService->generateMessageReportPDF($reportData);
                    $contentType = 'application/pdf';
                    $filename = 'message_report_' . date('Y-m-d') . '.pdf';
                    break;
                    
                default:
                    return $this->errorResponse("Unsupported export format: {$format}", 400);
            }
            
            return response()->streamDownload(function () use ($content) {
                echo $content;
            }, $filename, [
                'Content-Type' => $contentType,
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get dashboard statistics
     */
    public function getDashboardStats(): JsonResponse
    {
        try {
            $stats = $this->analyticsService->getDashboardStats();
            return $this->successResponse($stats);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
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
     * Get role statistics
     */
    public function getRoleStats(): JsonResponse
    {
        try {
            $stats = $this->analyticsService->getRoleStats();
            return $this->successResponse($stats);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get campaign type performance
     */
    public function getCampaignTypePerformance(): JsonResponse
    {
        try {
            $data = $this->analyticsService->getCampaignTypePerformance();
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get template performance metrics
     */
    public function getTemplatePerformance(): JsonResponse
    {
        try {
            $data = $this->analyticsService->getTemplatePerformance();
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get contact growth metrics
     */
    public function getContactGrowth(Request $request): JsonResponse
    {
        try {
            $months = $request->input('months', 6);
            $data = $this->analyticsService->getContactGrowth($months);
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get user activity metrics
     */
    public function getUserActivity(Request $request): JsonResponse
    {
        try {
            $days = $request->input('days', 30);
            $data = $this->analyticsService->getUserActivity($days);
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get campaign performance data
     */
    public function getCampaignPerformance(Request $request): JsonResponse
    {
        try {
            $limit = $request->input('limit', 10);
            $data = $this->analyticsService->getCampaignPerformance($limit);
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get delivery data by time of day
     */
    public function getDeliveryByTime(): JsonResponse
    {
        try {
            $data = $this->analyticsService->getDeliveryByTime();
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get delivery data by day of week
     */
    public function getDeliveryByDay(): JsonResponse
    {
        try {
            $data = $this->analyticsService->getDeliveryByDay();
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get monthly activity data
     */
    public function getMonthlyActivity(Request $request): JsonResponse
    {
        try {
            $months = $request->input('months', 6);
            $data = $this->analyticsService->getMonthlyActivity($months);
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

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
     * Get detailed campaign analytics
     */
    public function getDetailedCampaignAnalytics(Request $request, $campaignId): JsonResponse
    {
        try {
            $data = $this->analyticsService->getDetailedCampaignAnalytics($campaignId);
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Get performance dashboard data
     */
    public function getPerformanceDashboard(): JsonResponse
    {
        try {
            $data = $this->analyticsService->getPerformanceDashboard();
            return $this->successResponse($data);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Export campaign report
     * 
     * @param Request $request
     * @param string $format Format to export (csv, xlsx, pdf)
     * @return StreamedResponse|JsonResponse
     */
    public function exportCampaignReport(Request $request, string $format = 'csv')
    {
        try {
            $filters = $request->only(['startDate', 'endDate', 'status']);
            
            switch ($format) {
                case 'csv':
                    $content = $this->analyticsService->exportCampaignReportCSV($filters);
                    $contentType = 'text/csv';
                    $filename = 'campaign_report_' . date('Y-m-d') . '.csv';
                    break;
                    
                case 'xlsx':
                    $content = $this->analyticsService->exportCampaignReportXLSX($filters);
                    $contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
                    $filename = 'campaign_report_' . date('Y-m-d') . '.xlsx';
                    break;
                    
                case 'pdf':
                    $content = $this->analyticsService->exportCampaignReportPDF($filters);
                    $contentType = 'application/pdf';
                    $filename = 'campaign_report_' . date('Y-m-d') . '.pdf';
                    break;
                    
                default:
                    return $this->errorResponse("Unsupported export format: {$format}", 400);
            }
            
            return response()->streamDownload(function () use ($content) {
                echo $content;
            }, $filename, [
                'Content-Type' => $contentType,
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    /**
     * Export contact report
     * 
     * @param Request $request
     * @param string $format Format to export (csv, xlsx, pdf)
     * @return StreamedResponse|JsonResponse
     */
    public function exportContactReport(Request $request, string $format = 'csv')
    {
        try {
            $filters = $request->only(['startDate', 'endDate', 'group_id']);
            
            switch ($format) {
                case 'csv':
                    $content = $this->analyticsService->exportContactReportCSV($filters);
                    $contentType = 'text/csv';
                    $filename = 'contact_report_' . date('Y-m-d') . '.csv';
                    break;
                    
                case 'xlsx':
                    $content = $this->analyticsService->exportContactReportXLSX($filters);
                    $contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
                    $filename = 'contact_report_' . date('Y-m-d') . '.xlsx';
                    break;
                    
                case 'pdf':
                    $content = $this->analyticsService->exportContactReportPDF($filters);
                    $contentType = 'application/pdf';
                    $filename = 'contact_report_' . date('Y-m-d') . '.pdf';
                    break;
                    
                default:
                    return $this->errorResponse("Unsupported export format: {$format}", 400);
            }
            
            return response()->streamDownload(function () use ($content) {
                echo $content;
            }, $filename, [
                'Content-Type' => $contentType,
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            ]);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}