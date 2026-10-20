<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
// PUBLIC CONTROLLER
Route::group(['namespace' => 'App\Http\Controllers\Api'], function (){
    Route::post('cliente/cadastro', 'CustomerController@store');
    Route::post('empresa/cadastro', 'CompanyController@store');
    Route::get('states', 'CitiesStatesController@index_states');
    Route::get('cities', 'CitiesStatesController@index_cities');
    Route::get('cities/nearest', 'CitiesStatesController@nearest_city');
    Route::get('public/companies', 'PublicCompanyController@index');
    Route::get('public/companies/{id}', 'PublicCompanyController@show')->whereNumber('id');
    Route::get('public/companies/{id}/products', 'PublicCompanyController@products')->whereNumber('id');
    Route::get('public/products/{id}', 'PublicProductController@show')->whereNumber('id');
    Route::get('settings', 'SettingsController@index');
});


// AUTH CONTROLLER //
Route::group(['prefix' => 'auth', 'namespace' => 'App\Http\Controllers\Auth'], function () {
    Route::post('login', 'AuthController@login');

    Route::post('recover_password', 'AuthController@passwordRecovery'); // aqui envia o código de confirmação
    Route::post('reset_password', 'AuthController@resetPassword'); // aqui reseta a senha usando o código

    Route::group(['middleware' => 'auth:api'], function () {
        Route::get('logout', 'AuthController@logout');
        Route::get('user', 'AuthController@user');
        Route::post('change_password', 'AuthController@resetPassword');
    });
});

// MAIN ROUTES //
Route::group(
    ['namespace' => 'App\Http\Controllers\Api', 'middleware' => ['auth:api']],
    function () {

        // CLIENT MIDDLEWARE //
        Route::group(['middleware' => ['client']], function () {
            Route::get('addresses/all', 'AddressController@indexAll');
            Route::get('addresses/{id}/audits', 'AddressController@audits');
            Route::patch('addresses/{id}/restore', 'AddressController@restore');
            Route::resource('addresses', 'AddressController');

            // SETTINGS //
            Route::resource('settings', 'SettingsController')->except('index');
            Route::put('settings', 'SettingsController@update');

            // PUSH NOTIFICATIONS
            Route::put('notifications', 'NotificationController@sendNotification');

            // CLIENTS //
            Route::get('clients/all', 'ClientController@indexAll');
            Route::get('clients/{id}/audits', 'ClientController@audits');
            Route::patch('clients/{id}/restore', 'ClientController@restore');
            Route::resource('clients', 'ClientController');
            Route::resource('comments', 'CommentController');
            Route::resource('categories', 'CategoryController');
            Route::resource('alerts', 'AlertController');
            Route::resource('publicities', 'PublicityController');
            Route::get('companies/all', 'CompanyController@indexAll');
            Route::resource('companies', 'CompanyController');
            Route::patch('companies/{id}/restore', 'CompanyController@restore');
            Route::post('products-services/{id}/comment', 'ProductsServicesController@createComment');
            Route::resource('products-services', 'ProductsServicesController');
            Route::resource('vendas', 'VendaController');
        });
    }
);
