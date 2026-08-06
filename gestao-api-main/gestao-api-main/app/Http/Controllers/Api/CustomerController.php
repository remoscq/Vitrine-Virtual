<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Services\CustomerService;

class CustomerController extends Controller
{
    use ControllerTrait;

    public function __construct(CustomerService $service)
    {
        $this->service = $service;

        $this->middleware('permission:customers:list')->only(['index', 'indexAll']);
        //$this->middleware('permission:customers:create')->only('store');
        $this->middleware('permission:customers:edit')->only('update');
        $this->middleware('permission:customers:show')->only('show');
        $this->middleware('permission:customers:delete')->only(['destroy', 'restore']);
        $this->middleware('permission:customers:audits')->only('audits');
    }
}
