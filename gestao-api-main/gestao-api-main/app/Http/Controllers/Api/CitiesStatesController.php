<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\CitiesStatesService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CitiesStatesController extends Controller
{

    protected $service;

    public function __construct(CitiesStatesService $service)
    {
        $this->service = $service;
    }

    /**
     * Display a listing of the city resource.
     *
     * @param  Request  $request
     * @return \App\Http\Resources\CityCollection
     */
    public function index_cities(Request $request)
    {
        return $this->service->index_cities($request);
    }

    /**
     * Display a listing of the state  resource.
     *
     * @param  Request  $request
     * @return \App\Http\Resources\StateCollection
     */
    public function index_states(Request $request)
    {
        return $this->service->index_states($request);
    }

    /**
     * Display the specified resource.
     *
     * @param  Request  $request
     * @param  int  $id
     * @return JsonResponse
     */
}
