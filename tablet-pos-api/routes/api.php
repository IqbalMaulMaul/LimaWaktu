<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\BannerController;

Route::post('/login', [AuthController::class, 'login']);
// Public route untuk mengambil banner (Customer view)
Route::get('/banners', [BannerController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('menus', MenuController::class);

    Route::apiResource('transactions', TransactionController::class)
        ->only(['index', 'store']);
        
    // Route khusus admin untuk kelola banner (Create, Update, Delete)
    Route::post('/banners', [BannerController::class, 'store']);
    Route::put('/banners/{id}', [BannerController::class, 'update']);
    Route::delete('/banners/{id}', [BannerController::class, 'destroy']);
});