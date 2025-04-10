{{-- resources/views/exports/contact_report_pdf.blade.php --}}
<!DOCTYPE html>
<html>
<head>
    <title>Contacts Report</title>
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
        <h1>Contacts Report</h1>
        <p>{{ $dateRangeText }}</p>
        @if(isset($groupText) && $groupText)
        <p>{{ $groupText }}</p>
        @endif
        <p>Generated At: {{ $generatedAt }}</p>
    </div>

    <div class="report-stats">
        <strong>Total Contacts:</strong> {{ $stats['totalContacts'] }}<br>
        <strong>Total Campaign Participations:</strong> {{ $stats['totalCampaigns'] }}
    </div>

    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Phone Number</th>
                <th>Email</th>
                <th>Created At</th>
            </tr>
        </thead>
        <tbody>
            @foreach($data as $contact)
            <tr>
                <td>{{ is_array($contact) ? ($contact['id'] ?? 'N/A') : ($contact->id ?? 'N/A') }}</td>
                <td>{{ is_array($contact) ? ($contact['full_name'] ?? 'N/A') : ($contact->full_name ?? 'N/A') }}</td>
                <td>{{ is_array($contact) ? ($contact['phone_number'] ?? 'N/A') : ($contact->phone_number ?? 'N/A') }}</td>
                <td>{{ is_array($contact) ? ($contact['email'] ?? 'N/A') : ($contact->email ?? 'N/A') }}</td>
                <td>{{ is_array($contact) ? ($contact['created_at'] ?? 'N/A') : ($contact->created_at ?? 'N/A') }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer" style="margin-top: 20px; font-size: 11px; color: #666; text-align: center;">
        <p>This report was automatically generated. All times are in server time.</p>
    </div>
</body>
</html>