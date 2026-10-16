<?php

namespace Database\Seeders;

use App\Enums\UserRoles;
use App\Models\Company;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * 25 comerciantes FICTÍCIOS em Guanambi (BA), para testar a vitrine pública
 * (GET /public/companies?city_id=2911709) e a página /comerciantes da web.
 *
 * TUDO aqui é marcado como teste, porque a vitrine é pública e os links são
 * clicáveis:
 *
 *   - nome e razão social começam com "[TESTE]";
 *   - e-mails em @vitrine.test (TLD reservado, nunca entrega);
 *   - celulares 77 9 0000-00NN: celular brasileiro nunca começa com "9 0", então
 *     o link do WhatsApp abre mas não chega a ninguém;
 *   - documentos 00000000000NNN, com dígito verificador inválido;
 *   - Instagram só em alguns, com prefixo "teste.vitrine.";
 *   - rua "Rua de Teste" e observação no endereço.
 *
 * Idempotente: rodar de novo atualiza os mesmos 25 (chave: o e-mail), não
 * duplica. Recusa rodar em produção -- os usuários têm a senha de teste.
 *
 *   php artisan db:seed --class=GuanambiTestMerchantsSeeder
 */
class GuanambiTestMerchantsSeeder extends Seeder
{
    const STATE_ID = 29;      // Bahia
    const CITY_ID  = 2911709; // Guanambi (código IBGE)

    const MARKER = '[TESTE]';

    /** [nome, bairro, instagram] -- setores variados. */
    const MERCHANTS = [
        ['Padaria Pão Quentinho', 'Centro', 'paoquentinho'],
        ['Farmácia Saúde Já', 'Centro', null],
        ['Mercadinho Bom Preço', 'Brindes', null],
        ['Açougue Boi Gordo', 'São Sebastião', null],
        ['Hortifruti Sertão Verde', 'Paraíso', 'sertaoverde'],
        ['Barbearia Navalha de Ouro', 'Centro', 'navalhadeouro'],
        ['Salão Bela Flor', 'Bela Vista', 'belaflor'],
        ['Oficina Mecânica Motor Forte', 'Alvorada', null],
        ['Borracharia Pneu Novo', 'Brindes', null],
        ['Pet Shop Amigo Fiel', 'Paraíso', 'amigofiel'],
        ['Loja de Roupas Estilo Sertanejo', 'Centro', 'estilosertanejo'],
        ['Calçados Passo Firme', 'Centro', null],
        ['Material de Construção Tijolo & Cia', 'Novo Horizonte', null],
        ['Papelaria Lápis de Cor', 'Bela Vista', null],
        ['Eletricista Faísca Serviços', 'São Sebastião', null],
        ['Encanador Água Limpa', 'Alvorada', null],
        ['Assistência Técnica Celular Express', 'Centro', 'celularexpress'],
        ['Lanchonete Sabor da Esquina', 'Brindes', null],
        ['Pizzaria Forno a Lenha', 'Paraíso', 'fornoalenha'],
        ['Restaurante Tempero Baiano', 'Centro', 'temperobaiano'],
        ['Academia Corpo em Forma', 'Novo Horizonte', 'corpoemforma'],
        ['Floricultura Jardim Encantado', 'Bela Vista', null],
        ['Gráfica Impressão Rápida', 'Centro', null],
        ['Autoescola Direção Segura', 'Alvorada', null],
        ['Costureira Linha & Agulha', 'São Sebastião', null],
    ];

    public function run()
    {
        if (app()->environment('production')) {
            throw new RuntimeException('GuanambiTestMerchantsSeeder cria dados de TESTE e não roda em produção.');
        }

        DB::transaction(function () {
            foreach (self::MERCHANTS as $i => [$name, $neighborhood, $instagram]) {
                $n     = str_pad($i + 1, 2, '0', STR_PAD_LEFT);
                $email = "teste+guanambi-$n@vitrine.test";
                $phone = "779000000$n";

                $user = User::updateOrCreate(['email' => $email], [
                    'name'     => self::MARKER . " $name",
                    'phone'    => $phone,
                    'password' => bcrypt(123123123),
                ]);

                if (!$user->hasRole(UserRoles::COMPANY)) {
                    $user->assignRole(UserRoles::COMPANY);
                }

                $company = Company::withTrashed()->updateOrCreate(['email' => $email], [
                    'user_id'      => $user->id,
                    'name'         => self::MARKER . " $name",
                    'legal_name'   => self::MARKER . " $name LTDA",
                    'document'     => "00000000000$n" . '0',
                    'legal_entity' => 'PJ',
                    'cel_phone'    => $phone,
                    'instagram'    => $instagram ? "teste.vitrine.$instagram" : null,
                ]);

                $company->restore();

                $company->address()->updateOrCreate([], [
                    'zip_code'     => '46430000',
                    'street'       => 'Rua de Teste',
                    'house_number' => $i + 1,
                    'neighborhood' => $neighborhood,
                    'observation'  => 'Dados de teste (GuanambiTestMerchantsSeeder)',
                    'state_id'     => self::STATE_ID,
                    'city_id'      => self::CITY_ID,
                ]);
            }
        });
    }
}
