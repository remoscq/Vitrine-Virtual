<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Company;
use App\Models\ProductsServices;
use Illuminate\Database\Seeder;

class ProductsServicesSeeder extends Seeder
{
    /**
     * Demo products/services for the demo company (company@system.com).
     * Values are stored in cents, as the app expects.
     *
     * @return void
     */
    public function run()
    {
        $this->call(CategoriesSeeder::class);

        $company = Company::where('email', 'company@system.com')->firstOrFail();
        $address = $company->address;

        $data = [
            ['name' => 'Corrida de moto táxi (centro)', 'category' => 'Pagamentos', 'value' => 800, 'quantity' => 100, 'description' => 'Corrida dentro da região central da cidade.'],
            ['name' => 'Corrida de moto táxi (bairros)', 'category' => 'Pagamentos', 'value' => 1500, 'quantity' => 100, 'description' => 'Corrida para bairros afastados do centro.'],
            ['name' => 'Entrega de encomendas', 'category' => 'Pagamentos', 'value' => 1200, 'quantity' => 50, 'description' => 'Entrega de pacotes de até 5 kg na cidade.'],
            ['name' => 'Lavagem completa de moto', 'category' => 'Posto de lavagem', 'value' => 3000, 'quantity' => 20, 'description' => 'Lavagem com cera e limpeza de corrente.'],
            ['name' => 'Troca de óleo', 'category' => 'Oficina', 'value' => 4500, 'quantity' => 30, 'description' => 'Troca de óleo com filtro incluso.'],
            ['name' => 'Capacete fechado', 'category' => 'Loja de vestuário', 'value' => 18990, 'quantity' => 10, 'description' => 'Capacete fechado com viseira antirrisco.'],
            ['name' => 'Capa de chuva', 'category' => 'Loja de vestuário', 'value' => 7990, 'quantity' => 15, 'description' => 'Capa de chuva impermeável, tamanhos P ao GG.'],
            ['name' => 'Revisão geral', 'category' => 'Oficina', 'value' => 15000, 'quantity' => 10, 'description' => 'Revisão de freios, suspensão e parte elétrica.'],
        ];

        foreach ($data as $item) {
            ProductsServices::updateOrCreate(
                ['company_id' => $company->id, 'name' => $item['name']],
                [
                    'category_id' => Category::where('name', $item['category'])->value('id'),
                    'value'       => $item['value'],
                    'quantity'    => $item['quantity'],
                    'description' => $item['description'],
                    'state_id'    => $address?->state_id,
                    'city_id'     => $address?->city_id,
                ]
            );
        }
    }
}
