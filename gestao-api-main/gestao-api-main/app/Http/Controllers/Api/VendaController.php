<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Services\VendaService;

class VendaController extends Controller {
    
    use ControllerTrait;

    public function __construct(VendaService $service)
    {
        $this->service = $service;

        $this->middleware('permission:vendas:list')->only(['index', 'indexAll']);
        $this->middleware('permission:vendas:create')->only('store');
        $this->middleware('permission:vendas:edit')->only('update');
        $this->middleware('permission:vendas:show')->only('show');
        $this->middleware('permission:vendas:delete')->only(['destroy', 'restore']);
        $this->middleware('permission:vendas:audits')->only('audits');
    }
}