<?php

use Illuminate\Support\Facades\Route;

// Simple JSON response for root route - NO authentication
Route::get('/', function () {
    return response()->json([
        'message' => 'Polythene ERP API Server',
        'status' => 'Running', 
        'version' => '1.0',
        'timestamp' => now()->toISOString(),
        'endpoints' => [
            'api' => '/api/*',
            'auth' => '/api/login, /api/register',
            'dashboard' => '/api/dashboard',
            'materials' => '/api/materials'
        ]
    ]);
});

// Health check route
Route::get('/health', function () {
    return response()->json(['status' => 'ok']);
});

// If you need to serve a React app later, you can add:
// Route::get('/app/{any?}', function () {
//     return view('app');
// })->where('any', '.*');