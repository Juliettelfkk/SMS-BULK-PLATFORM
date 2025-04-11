<?php

return [
    'paths' => ['*'],  // This will allow all paths
    'allowed_methods' => ['*'],
    'allowed_origins' => ['http://localhost:3000'],  // Your Next.js URL
    'allowed_headers' => ['*', 'Authorization'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => true,
];
