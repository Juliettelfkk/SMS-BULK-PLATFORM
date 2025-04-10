<!DOCTYPE html>
<html>
<head>
    <title>Template Performance Report</title>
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
        <h1>Template Performance Report</h1>
        <p>{{ $dateRangeText }}</p>
        <p>Generated At: {{ $generatedAt }}</p>
    </div>

    <div class="report-stats">
        <strong>Total Templates:</strong> {{ $stats['totalTemplates'] }}<br>
        <strong>Total Campaign Usage:</strong> {{ $stats['campaignUsage'] }}<br>
        <strong>Total Instant Usage:</strong> {{ $stats['instantUsage'] }}
    </div>

    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>Campaign Usage</th>
                <th>Instant Usage</th>
                <th>Total Recipients</th>
                <th>Sent Count</th>
                <th>Success Rate (%)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($templates as $template)
            <tr>
                <td>{{ $template['id'] }}</td>
                <td>{{ $template['name'] }}</td>
                <td>{{ $template['type'] }}</td>
                <td>{{ $template['campaign_usage'] }}</td>
                <td>{{ $template['instant_usage'] }}</td>
                <td>{{ $template['total_recipients'] }}</td>
                <td>{{ $template['sent_count'] }}</td>
                <td>{{ $template['success_rate'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>