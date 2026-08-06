<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Services\CommentService;

class CommentController extends Controller
{
    use ControllerTrait;

    public function __construct(CommentService $service)
    {
        $this->service = $service;

        $this->middleware('permission:comments:list')->only(['index', 'indexAll']);
        $this->middleware('permission:comments:create')->only('store');
        $this->middleware('permission:comments:edit')->only('update');
        $this->middleware('permission:comments:show')->only('show');
        $this->middleware('permission:comments:delete')->only(['destroy', 'restore']);
        $this->middleware('permission:comments:audits')->only('audits');
    }
}
