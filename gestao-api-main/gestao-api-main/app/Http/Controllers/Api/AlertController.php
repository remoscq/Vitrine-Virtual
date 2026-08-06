<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Services\AlertService;

class AlertController extends Controller
{
    use ControllerTrait;

    public function __construct(AlertService $service)
    {
        $this->service = $service;

        $this->middleware('permission:alerts:list')->only(['index', 'indexAll']);
        $this->middleware('permission:alerts:create')->only('store');
        $this->middleware('permission:alerts:edit')->only('update');
        $this->middleware('permission:alerts:show')->only('show');
        $this->middleware('permission:alerts:delete')->only(['destroy', 'restore']);
        $this->middleware('permission:alerts:audits')->only('audits');
    }
}
