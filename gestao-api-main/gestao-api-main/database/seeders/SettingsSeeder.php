<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * php artisan db:seed --class=PaymentFormSeeder
     * @return void
     */
    public function run()
    {
        // CONFIGURAÇÕES DO PROJETO //
        if (!Setting::where('key', 'HOMEPAGE_YOUTUBE_ID')->first()) {
            Setting::updateOrCreate([
                'key'         => 'HOMEPAGE_YOUTUBE_ID',
                'value'       => 'jn33S-Nik6o',
                'description' => 'ID do vídeo na página inicial do app, logo após o login',
            ]);
        }
    }
}
