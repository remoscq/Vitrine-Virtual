<?php

namespace Database\Seeders;

use App\Models\State;
use Illuminate\Database\Seeder;

class StatesSeeder extends Seeder
{
    /**
     * Popula os estados a partir de database/data/states.json (dados do IBGE).
     * Para atualizar o arquivo: php artisan app:sync-locations
     *
     * @return void
     */
    public function run()
    {
        $states = json_decode(file_get_contents(database_path('data/states.json')), true);

        State::upsert($states, ['id'], ['name', 'uf']);
    }
}
