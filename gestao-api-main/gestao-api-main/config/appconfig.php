<?php

return [
    'app' => [
        'url'      => env('APP_URL'),
        'url_site' => env('APP_URL_SITE')
    ],
    'firebase' => [
        'token' => env('FIREBASE_TOKEN'),
        'credential' => env('FIREBASE_CREDENTIAL'),
        'storage_bucket' => env('FIREBASE_STORAGE_BUCKET')
    ]
];
