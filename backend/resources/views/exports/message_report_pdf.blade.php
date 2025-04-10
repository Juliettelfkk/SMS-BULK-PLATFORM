{{-- resources/views/exports/message_report_pdf.blade.php --}}
<!DOCTYPE html>
<html>
<head>
    <title>Message Delivery Report</title>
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
        .badge {
            display: inline-block;
            padding: 2px 5px;
            font-size: 11px;
            border-radius: 3px;
        }
        .badge-sent {
            background-color: #d1fae5;
            color: #065f46;
        }
        .badge-failed {
            background-color: #fee2e2;
            color: #991b1b;
        }
        .badge-pending {
            background-color: #fef3c7;
            color: #92400e;
        }
        .badge-campaign {
            background-color: #dbeafe;
            color: #1e40af;
        }
        .badge-instant {
            background-color: #ede9fe;
            color: #5b21b6;
        }
    </style>
</head>
<body>
    <div class="report-header">
        <h1>Message Delivery Report</h1>
        <p>{{ $dateRangeText }}</p>
        <p>{{ $messageTypeText }}</p>
        <p>Generated At: {{ $generatedAt }}</p>
    </div>

    <div class="report-stats">
        <strong>Total Messages:</strong> {{ number_format($stats['totalMessages']) }}<br>
        <strong>Delivered:</strong> {{ number_format($stats['deliveredMessages']) }}<br>
        <strong>Failed:</strong> {{ number_format($stats['failedMessages']) }}<br>
        <strong>Pending:</strong> {{ number_format($stats['pendingMessages']) }}<br>
        <strong>Delivery Rate:</strong> {{ $stats['deliveryRate'] }}%
    </div>

    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Campaign</th>
                <th>Recipient</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Created</th>
                <th>Sent</th>
            </tr>
        </thead>
        <tbody>
            @foreach($data as $message)
            <tr>
                <td>{{ $message['id'] }}</td>
                <td>
                    <span class="badge {{ $message['type'] === 'Campaign' ? 'badge-campaign' : 'badge-instant' }}">
                        {{ $message['type'] }}
                    </span>
                </td>
                <td>{{ $message['campaign_name'] }}</td>
                <td>{{ $message['recipient'] }}</td>
                <td>{{ $message['phone_number'] }}</td>
                <td>
                    <span class="badge 
                        {{ $message['status'] === 'sent' ? 'badge-sent' : 
                           ($message['status'] === 'failed' ? 'badge-failed' : 'badge-pending') }}">
                        {{ ucfirst($message['status']) }}
                    </span>
                </td>
                <td>{{ $message['created_at'] }}</td>
                <td>{{ $message['sent_at'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer" style="margin-top: 20px; font-size: 11px; color: #666; text-align: center;">
        <p>This report was automatically generated. All times are in server time.</p>
    </div>
</body>
</html>