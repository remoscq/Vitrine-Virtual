<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Services\PublicityService;

class PublicityController extends Controller
{
    use ControllerTrait;

    public function __construct(PublicityService $service)
    {
        $this->service = $service;

        $this->middleware('permission:publicities:list')->only(['index', 'indexAll']);
        $this->middleware('permission:publicities:create')->only('store');
        $this->middleware('permission:publicities:edit')->only('update');
        $this->middleware('permission:publicities:show')->only('show');
        $this->middleware('permission:publicities:delete')->only(['destroy', 'restore']);
        $this->middleware('permission:publicities:audits')->only('audits');
    }
}
