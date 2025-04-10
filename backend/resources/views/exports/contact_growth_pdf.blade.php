<!DOCTYPE html>
<html>
<head>
    <title>Contact Growth Report</title>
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
    </style>
</head>
<body>
    <div class="report-header">
        <h1>Contact Growth Report</h1>
        <p>Period: Last {{ $period }}</p>
        <p>Generated At: {{ $generatedAt }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th>Month</th>
                <th>New Contacts</th>
                <th>Blacklisted</th>
                <th>Net Growth</th>
                <th>Campaign Messages</th>
                <th>Instant Messages</th>
                <th>Total Messages</th>
            </tr>
        </thead>
        <tbody>
            @foreach($growthData as $month)
            <tr>
                <td>{{ $month['label'] }}</td>
                <td>{{ $month['new_contacts'] }}</td>
                <td>{{ $month['blacklisted'] }}</td>
                <td>{{ $month['net_growth'] }}</td>
                <td>{{ $month['campaign_messages'] }}</td>
                <td>{{ $month['instant_messages'] }}</td>
                <td>{{ $month['total_messages'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>