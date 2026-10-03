<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class SyncLocations extends Command
{
    const IBGE_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades';

    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:sync-locations';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Busca estados e municípios na API do IBGE e regera database/data/states.json e cities.json';

    /**
     * Execute the console command.
     *
     * @return int
     */
    public function handle()
    {
        $states = Http::retry(3, 1000)->get(self::IBGE_URL . '/estados')->throw()->collect()
            ->map(fn ($state) => [
                'id'   => $state['id'],
                'name' => $state['nome'],
                'uf'   => $state['sigla'],
            ])
            ->sortBy('id')
            ->values();

        $cities = $states->flatMap(function ($state) {
            $this->info("Buscando municípios de {$state['uf']}");

            return Http::retry(3, 1000)->get(self::IBGE_URL . "/estados/{$state['uf']}/municipios")->throw()->collect()
                ->map(fn ($city) => [
                    'id'       => $city['id'],
                    'name'     => $city['nome'],
                    'state_id' => $state['id'],
                ]);
        })
            ->sortBy('id')
            ->values();

        $this->writeJson('states.json', $states->all());
        $this->writeJson('cities.json', $cities->all());

        $this->info("{$states->count()} estados e {$cities->count()} municípios salvos em database/data");
        return 0;
    }

    /**
     * Grava um registro por linha, para que atualizações gerem diffs legíveis.
     */
    private function writeJson(string $file, array $rows)
    {
        $lines = array_map(fn ($row) => '  ' . json_encode($row, JSON_UNESCAPED_UNICODE), $rows);

        file_put_contents(database_path("data/$file"), "[\n" . implode(",\n", $lines) . "\n]\n");
    }
}
