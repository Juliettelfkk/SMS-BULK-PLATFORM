<!DOCTYPE html>
<html>
<head>
    <title>User Activity Report</title>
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
        .section {
            margin-top: 30px;
        }
    </style>
</head>
<body>
    <div class="report-header">
        <h1>User Activity Report</h1>
        <p>Period: Last {{ $period }}</p>
        <p>Generated At: {{ $generatedAt }}</p>
    </div>

    <div class="report-stats">
        <strong>Total Activities:</strong> {{ $activityData['total_activities'] }}
    </div>

    <div class="section">
        <h2>Top Users by Activity</h2>
        <table>
            <thead>
                <tr>
                    <th>User ID</th>
                    <th>User Name</th>
                    <th>Role</th>
                    <th>Activity Count</th>
                </tr>
            </thead>
            <tbody>
                @foreach($activityData['top_users'] as $user)
                <tr>
                    <td>{{ $user->user_id }}</td>
                    <td>{{ $user->user_name }}</td>
                    <td>{{ $user->role_name }}</td>
                    <td>{{ $user->activity_count }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>Action Breakdown</h2>
        <table>
            <thead>
                <tr>
                    <th>Action</th>
                    <th>Count</th>
                </tr>
            </thead>
            <tbody>
                @foreach($activityData['action_breakdown'] as $action)
                <tr>
                    <td>{{ $action->action }}</td>
                    <td>{{ $action->count }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>Daily Activity</h2>
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Activity Count</th>
                </tr>
            </thead>
            <tbody>
                @foreach($activityData['daily_activity'] as $day)
                <tr>
                    <td>{{ $day['date'] }}</td>
                    <td>{{ $day['count'] }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</body>
</html>