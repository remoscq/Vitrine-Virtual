<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\CitiesStatesService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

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
     * Cidade cuja sede municipal é a mais próxima das coordenadas informadas.
     * Pública: usada pela vitrine web para sugerir a cidade do visitante.
     *
     * @param  Request  $request
     * @return JsonResponse
     */
    public function nearest_city(Request $request)
    {
        try {
            $city = $this->service->nearest_city($request);
        } catch (ValidationException $v) {
            return $this->error($v->errors(), 422);
        }

        if (!$city) {
            return $this->error('Nenhuma cidade próxima dessas coordenadas', 404);
        }

        return response()->json($city);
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
