<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Services\CategoryService;

class CategoryController extends Controller
{
    use ControllerTrait;

    public function __construct(CategoryService $service)
    {
        $this->service = $service;

        //$this->middleware('permission:categories:list')->only(['index', 'indexAll']);
        $this->middleware('permission:categories:create')->only('store');
        $this->middleware('permission:categories:edit')->only('update');
        $this->middleware('permission:categories:show')->only('show');
        $this->middleware('permission:categories:delete')->only(['destroy', 'restore']);
        $this->middleware('permission:categories:audits')->only('audits');
    }
}
