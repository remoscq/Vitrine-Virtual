<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\State;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CitiesSeeder extends Seeder
{
    public function run()
    {
        $states = State::all();


            $states->each(function($state) {
                DB::transaction(function () use ($state) {
                    $cities = Http::get("http://servicodados.ibge.gov.br/api/v1/localidades/estados/$state->uf/municipios");
                    Log::info("Populating ibge for cities in the state of $state->uf");
                    $cities->collect()->each(
                        function ($city) use ($state) {
                            City::updateOrCreate(['name' => $city['nome'], 'state_id' => $state->id], ['id' => $city['id']]);
                            Log::info("City updated:", ['id' => $city['id'], 'city' => $city['nome'], 'state' => $state->uf]);
                        }
                    );
                });
            });
    }
}
