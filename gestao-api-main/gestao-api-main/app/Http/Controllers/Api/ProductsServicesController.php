<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Services\ProductsServicesService;

class ProductsServicesController extends Controller
{

    use ControllerTrait;

    public function __construct(ProductsServicesService $service)
    {
        $this->service = $service;

        //$this->middleware('permission:product-services:list')->only(['index', 'indexAll']);
        //$this->middleware('permission:product-services:create')->only('store');
        $this->middleware('permission:product-services:edit')->only('update');
        $this->middleware('permission:product-services:show')->only('show');
        $this->middleware('permission:product-services:delete')->only(['destroy', 'restore']);
        $this->middleware('permission:product-services:audits')->only('audits');
    }
}
