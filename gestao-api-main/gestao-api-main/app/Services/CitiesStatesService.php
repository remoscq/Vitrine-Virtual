<?php

namespace App\Services;

use App\Http\Resources\DefaultCollection;
use App\Models\City;
use App\Models\State;
use App\Utils\Helpers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CitiesStatesService {


    public function index_cities(Request $request){
        $city = new City();
        $cities = Helpers::indexQueryBuilder($request, ['state'], $city);
        return new DefaultCollection($cities);
    }

    /**
     * Distância máxima, em graus, entre o ponto e a sede municipal mais
     * próxima. ~330 km: cobre os municípios enormes da Amazônia, onde a sede
     * pode ficar muito longe de partes do território, e recusa pontos claramente
     * fora do Brasil.
     */
    const NEAREST_MAX_DEGREES = 3;

    /**
     * Cidade com a sede mais próxima de (latitude, longitude).
     *
     * Aproximação equiretangular -- o comprimento de um grau de longitude é
     * corrigido por cos(latitude). Para escolher a MAIS PRÓXIMA entre sedes a
     * dezenas de km uma da outra o erro é desprezível, e evita trigonometria
     * por linha. Na divisa entre municípios pode escolher o vizinho: a sede mais
     * próxima não é necessariamente o município onde o ponto está.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function nearest_city(Request $request): ?City
    {
        $data = Validator::make($request->all(), [
            'latitude'  => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
        ])->validate();

        $lat = (float) $data['latitude'];
        $lng = (float) $data['longitude'];
        $cos = cos(deg2rad($lat));

        $city = City::query()
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->select('cities.*')
            ->selectRaw(
                'POW(latitude - ?, 2) + POW((longitude - ?) * ?, 2) AS distance_squared',
                [$lat, $lng, $cos]
            )
            ->orderBy('distance_squared')
            ->with('state')
            ->first();

        if (!$city || $city->distance_squared > self::NEAREST_MAX_DEGREES ** 2) {
            return null;
        }

        return $city->makeHidden('distance_squared');
    }

    public function index_states(Request $request){
        $state = new State();
        $states = Helpers::indexQueryBuilder($request, [], $state);
        return new DefaultCollection($states);
    }

}