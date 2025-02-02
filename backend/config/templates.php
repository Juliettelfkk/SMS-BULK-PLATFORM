<?php

return [
    'standard_variables' => [
    [
        'name' => 'year',
        'description' => 'Current year (YYYY)',
        'example' => date('Y'),
        'type' => 'date',
    ],
    [
        'name' => 'month',
        'description' => 'Current month name',
        'example' => date('F'),
        'type' => 'date',
    ],
    [
        'name' => 'phone',
        'description' => 'Contact phone number',
        'example' => '0777777777',
        'type' => 'contact',
    ],
    [
        'name' => 'email',
        'description' => 'Email address',
        'example' => 'user@example.com',
        'type' => 'contact',
    ],
    [
        'name' => 'company',
        'description' => 'Company name',
        'example' => 'Acme Corp',
        'type' => 'organization',
    ],
    [
        'name' => 'date',
        'description' => 'Current date (DD/MM/YYYY)',
        'example' => date('d/m/Y'),
        'type' => 'date',
    ],


        // ... rest of your variables
    ]
];
