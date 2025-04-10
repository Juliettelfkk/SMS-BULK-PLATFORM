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
        <strong>Total Messages:</strong> {{ $stats['totalMessages'] }}<br>
        <strong>Delivered Messages:</strong> {{ $stats['deliveredMessages'] }}<br>
        <strong>Failed Messages:</strong> {{ $stats['failedMessages'] }}<br>
        <strong>Pending Messages:</strong> {{ $stats['pendingMessages'] }}<br>
        <strong>Delivery Rate:</strong> {{ $stats['deliveryRate'] }}%
    </div>

    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Campaign Name</th>
                <th>Recipient</th>
                <th>Phone Number</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Sent At</th>
            </tr>
        </thead>
        <tbody>
            @foreach($data as $message)
            <tr>
                <td>{{ $message['id'] }}</td>
                <td>{{ $message['type'] }}</td>
                <td>{{ $message['campaign_name'] }}</td>
                <td>{{ $message['recipient'] }}</td>
                <td>{{ $message['phone_number'] }}</td>
                <td>{{ $message['status'] }}</td>
                <td>{{ $message['created_at'] }}</td>
                <td>{{ $message['sent_at'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>