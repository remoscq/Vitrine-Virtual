<?php

namespace Database\Seeders;

use App\Models\City;
use Illuminate\Database\Seeder;

class CitiesSeeder extends Seeder
{
    /**
     * Popula os municípios a partir de database/data/cities.json (dados do IBGE).
     * Depende do StatesSeeder. Para atualizar o arquivo: php artisan app:sync-locations
     *
     * @return void
     */
    public function run()
    {
        $cities = json_decode(file_get_contents(database_path('data/cities.json')), true);

        foreach (array_chunk($cities, 1000) as $chunk) {
            City::upsert($chunk, ['id'], ['name', 'state_id', 'latitude', 'longitude']);
        }
    }
}
