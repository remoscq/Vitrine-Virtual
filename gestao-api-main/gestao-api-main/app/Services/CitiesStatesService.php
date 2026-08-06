<?php

namespace App\Services;

use App\Http\Resources\DefaultCollection;
use App\Models\City;
use App\Models\State;
use App\Utils\Helpers;
use Illuminate\Http\Request;

class CitiesStatesService {


    public function index_cities(Request $request){
        $city = new City();
        $cities = Helpers::indexQueryBuilder($request, ['state'], $city);
        return new DefaultCollection($cities);
    }

    public function index_states(Request $request){
        $state = new State();
        $states = Helpers::indexQueryBuilder($request, [], $state);
        return new DefaultCollection($states);
    }

}