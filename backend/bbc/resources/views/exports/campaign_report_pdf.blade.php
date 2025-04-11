{{-- resources/views/exports/campaign_report_pdf.blade.php --}}
<!DOCTYPE html>
<html>
<head>
    <title>Campaign Performance Report</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            font-size: 12px;
        }
        table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: 20px;
        }
        table, th, td { 
            border: 1px solid #ddd; 
            padding: 8px; 
        }
        th { 
            background-color: #f2f2f2; 
            text-align: left; 
        }
        .report-header {
            margin-bottom: 20px;
            text-align: left;
        }
        .report-stats {
            margin-bottom: 20px;
        }
    </style>
</head>
<body>
    <div class="report-header">
        <h1>Campaign Performance Report</h1>
        <p>{{ $dateRangeText }}</p>
        <p>{{ $statusText }}</p>
        <p>Generated At: {{ $generatedAt }}</p>
    </div>

    <div class="report-stats">
        <strong>Total Campaigns:</strong> {{ $stats['totalCampaigns'] }}<br>
        <strong>Total Recipients:</strong> {{ $stats['totalRecipients'] }}<br>
        <strong>Total Sent:</strong> {{ $stats['totalSent'] }}<br>
        <strong>Total Failed:</strong> {{ $stats['totalFailed'] }}<br>
        <strong>Overall Success Rate:</strong> {{ $stats['overallSuccessRate'] }}%
    </div>
    
    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Total Recipients</th>
                <th>Sent</th>
                <th>Failed</th>
                <th>Success Rate (%)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($data as $campaign)
            <tr>
                <td>{{ $campaign['id'] }}</td>
                <td>{{ $campaign['name'] }}</td>
                <td>{{ $campaign['status'] }}</td>
                <td>{{ $campaign['created_at'] }}</td>
                <td>{{ $campaign['total_recipients'] }}</td>
                <td>{{ $campaign['sent_count'] }}</td>
                <td>{{ $campaign['failed_count'] }}</td>
                <td>{{ $campaign['success_rate'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer" style="margin-top: 20px; font-size: 11px; color: #666; text-align: center;">
        <p>This report was automatically generated. All times are in server time.</p>
    </div>
</body>
</html>