<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Services\CompanyService;

class CompanyController extends Controller
{
    use ControllerTrait;

    public function __construct(CompanyService $service)
    {
        $this->service = $service;

        $this->middleware('permission:companies:list')->only(['index', 'indexAll']);
        //$this->middleware('permission:companies:create')->only('store');
        $this->middleware('permission:companies:edit')->only('update');
        $this->middleware('permission:companies:show')->only('show');
        $this->middleware('permission:companies:delete')->only(['destroy', 'restore']);
        $this->middleware('permission:companies:audits')->only('audits');
    }
}
