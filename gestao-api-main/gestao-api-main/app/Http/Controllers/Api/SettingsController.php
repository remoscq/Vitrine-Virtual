<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Services\SettingsService;


class SettingsController extends Controller
{
    use ControllerTrait;

    public function __construct(SettingsService $service)
    {
        $this->service = $service;

        $this->middleware('permission:settings:create')->only('store');
        $this->middleware('permission:settings:edit')->only('update');
        $this->middleware('permission:settings:delete')->only(['destroy', 'restore']);
    }
}
