<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class SyncLocations extends Command
{
    const IBGE_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades';

    /**
     * Coordenadas da sede de cada município, por código IBGE. A API de
     * localidades do IBGE não fornece latitude/longitude; este dataset (licença
     * MIT) usa os mesmos códigos. Usado por GET /cities/nearest.
     */
    const COORDINATES_URL = 'https://raw.githubusercontent.com/kelvins/municipios-brasileiros/main/csv/municipios.csv';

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
    protected $description = 'Busca estados e municípios na API do IBGE (e as coordenadas dos municípios) e regera database/data/states.json e cities.json';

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

        $coordinates = $this->fetchCoordinates();

        $cities = $cities->map(fn ($city) => array_merge($city, [
            'latitude'  => $coordinates[$city['id']]['latitude'] ?? null,
            'longitude' => $coordinates[$city['id']]['longitude'] ?? null,
        ]));

        $missing = $cities->whereNull('latitude')->count();
        if ($missing > 0) {
            $this->warn("$missing municípios ficaram sem coordenadas (não aparecem em /cities/nearest)");
        }

        $this->writeJson('states.json', $states->all());
        $this->writeJson('cities.json', $cities->all());

        $this->info("{$states->count()} estados e {$cities->count()} municípios salvos em database/data");
        return 0;
    }

    /**
     * Grava um registro por linha, para que atualizações gerem diffs legíveis.
     */
    /**
     * Coordenadas por código IBGE. Se o dataset não puder ser baixado, mantém
     * as que já estão no cities.json atual, para uma falha de rede não apagar
     * as coordenadas versionadas.
     */
    private function fetchCoordinates(): array
    {
        try {
            $csv = Http::retry(3, 1000)->get(self::COORDINATES_URL)->throw()->body();
        } catch (\Exception $e) {
            $this->warn('Não foi possível baixar as coordenadas; mantendo as do cities.json atual');

            return collect(json_decode(file_get_contents(database_path('data/cities.json')), true))
                ->keyBy('id')
                ->map(fn ($city) => [
                    'latitude'  => $city['latitude'] ?? null,
                    'longitude' => $city['longitude'] ?? null,
                ])
                ->all();
        }

        $lines  = array_filter(explode("\n", trim($csv)));
        $header = str_getcsv(array_shift($lines));

        return collect($lines)
            ->map(fn ($line) => array_combine($header, str_getcsv($line)))
            ->keyBy(fn ($row) => (int) $row['codigo_ibge'])
            ->map(fn ($row) => [
                'latitude'  => (float) $row['latitude'],
                'longitude' => (float) $row['longitude'],
            ])
            ->all();
    }

    private function writeJson(string $file, array $rows)
    {
        $lines = array_map(fn ($row) => '  ' . json_encode($row, JSON_UNESCAPED_UNICODE), $rows);

        file_put_contents(database_path("data/$file"), "[\n" . implode(",\n", $lines) . "\n]\n");
    }
}
