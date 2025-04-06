<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Standard Template Variables
    |--------------------------------------------------------------------------
    |
    | These are the standard variables that are available in all templates
    | without requiring specific file headers. These variables will be
    | replaced with data from the contact model.
    |
    */
    'standard_variables' => [
        ['name' => 'full_name', 'description' => 'Contact full name'],
        ['name' => 'email', 'description' => 'Contact email address'],
        ['name' => 'phone_number', 'description' => 'Contact phone number'],
        ['name' => 'address', 'description' => 'Contact address'],
        ['name' => 'date', 'description' => 'Current date in Y-m-d format'],
        ['name' => 'time', 'description' => 'Current time in H:i format'],
        ['name' => 'datetime', 'description' => 'Current date and time'],
    ],
];