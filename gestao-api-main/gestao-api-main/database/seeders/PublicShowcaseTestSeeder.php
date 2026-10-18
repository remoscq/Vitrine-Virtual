<?php

namespace Database\Seeders;

use App\Enums\UserRoles;
use App\Models\Category;
use App\Models\Company;
use App\Models\ProductsServices;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Dados de TESTE para os endpoints públicos (/public/companies/{id}, /public/products/{id}):
 * comentários em produtos da empresa demo e uma loja desativada com um produto.
 *
 * Depende do ProductsServicesSeeder. Idempotente e recusa rodar em produção.
 *
 *   php artisan db:seed --class=PublicShowcaseTestSeeder
 */
class PublicShowcaseTestSeeder extends Seeder
{
    // [nome do autor, produto da empresa demo, nota, texto]
    const COMMENTS = [
        ['Maria Teste', 'Revisão geral', 5, 'Serviço caprichado, recomendo.'],
        ['João Teste', 'Revisão geral', 4, 'Bom atendimento, só demorou um pouco.'],
        ['Ana Teste', 'Troca de óleo', 5, 'Rápido e com preço justo.'],
    ];

    public function run()
    {
        if (app()->environment('production')) {
            throw new RuntimeException('PublicShowcaseTestSeeder cria dados de TESTE e não roda em produção.');
        }

        DB::transaction(function () {
            $this->seedComments();
            $this->seedDisabledCompany();
        });
    }

    private function seedComments()
    {
        $demo = Company::where('email', 'company@system.com')->firstOrFail();

        foreach (self::COMMENTS as $i => [$author, $productName, $rating, $text]) {
            // Senha aleatória: autores só existem para assinar comentários.
            $user = User::firstOrCreate(
                ['email' => 'teste+comentario-' . ($i + 1) . '@vitrine.test'],
                ['name' => $author, 'phone' => '7790000010' . ($i + 1), 'password' => bcrypt(Str::random(32))]
            );

            $product = ProductsServices::where('company_id', $demo->id)->where('name', $productName)->firstOrFail();

            $product->comments()->updateOrCreate(['user_id' => $user->id], ['text' => $text, 'rating' => $rating]);
            $product->update(['rating' => $product->comments()->avg('rating')]);
        }
    }

    private function seedDisabledCompany()
    {
        $email = 'teste+desativada@vitrine.test';

        $user = User::updateOrCreate(['email' => $email], [
            'name'     => '[TESTE] Loja Desativada',
            'phone'    => '77900000099',
            'password' => bcrypt(Str::random(32)),
        ]);

        if (!$user->hasRole(UserRoles::COMPANY)) {
            $user->assignRole(UserRoles::COMPANY);
        }

        $company = Company::withTrashed()->updateOrCreate(['email' => $email], [
            'user_id'      => $user->id,
            'name'         => '[TESTE] Loja Desativada',
            'legal_name'   => '[TESTE] Loja Desativada LTDA',
            'document'     => '00000000000990',
            'legal_entity' => 'PJ',
            'cel_phone'    => '77900000099',
        ]);

        $company->address()->updateOrCreate([], [
            'zip_code'     => '46430000',
            'street'       => 'Rua de Teste',
            'house_number' => 99,
            'neighborhood' => 'Centro',
            'observation'  => 'Dados de teste (PublicShowcaseTestSeeder)',
            'state_id'     => GuanambiTestMerchantsSeeder::STATE_ID,
            'city_id'      => GuanambiTestMerchantsSeeder::CITY_ID,
        ]);

        ProductsServices::updateOrCreate(
            ['company_id' => $company->id, 'name' => '[TESTE] Produto de loja desativada'],
            [
                'category_id' => Category::orderBy('id')->value('id'),
                'description' => 'Não deve aparecer na vitrine pública.',
                'value'       => 1000,
                'quantity'    => 1,
                'state_id'    => GuanambiTestMerchantsSeeder::STATE_ID,
                'city_id'     => GuanambiTestMerchantsSeeder::CITY_ID,
            ]
        );

        // Desativa por último: a vitrine pública deve ignorar a loja e o produto.
        $company->delete();
    }
}
