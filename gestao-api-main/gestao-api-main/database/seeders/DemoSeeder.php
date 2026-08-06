<?php

namespace Database\Seeders;

use App\Enums\UserRoles;
use App\Models\Company;
use App\Models\State;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DemoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        DB::transaction(function () {        
            State::updateOrCreate(['id' => 11, 'name' => 'Rondônia', 'uf' => 'RO']);
            State::updateOrCreate(['id' => 12, 'name' => 'Acre', 'uf' => 'AC']);
            State::updateOrCreate(['id' => 14, 'name' => 'Roraima', 'uf' => 'RR']);
            State::updateOrCreate(['id' => 15, 'name' => 'Pará', 'uf' => 'PA']);
            State::updateOrCreate(['id' => 16, 'name' => 'Amapá', 'uf' => 'AP']);
            State::updateOrCreate(['id' => 17, 'name' => 'Tocatins', 'uf' => 'TO']);
            State::updateOrCreate(['id' => 21, 'name' => 'Maranhão', 'uf' => 'MA']);
            State::updateOrCreate(['id' => 22, 'name' => 'Piauí', 'uf' => 'PI']);
            State::updateOrCreate(['id' => 23, 'name' => 'Ceará', 'uf' => 'CE']);
            State::updateOrCreate(['id' => 24, 'name' => 'Rio Grande do Norte', 'uf' => 'RN']);
            State::updateOrCreate(['id' => 25, 'name' => 'Paraíba', 'uf' => 'PB']);
            State::updateOrCreate(['id' => 26, 'name' => 'Pernambuco', 'uf' => 'PE']);
            State::updateOrCreate(['id' => 27, 'name' => 'Alagoas', 'uf' => 'AL']);
            State::updateOrCreate(['id' => 28, 'name' => 'Sergipe', 'uf' => 'SE']);
            State::updateOrCreate(['id' => 29, 'name' => 'Bahia', 'uf' => 'BA']);
            State::updateOrCreate(['id' => 32, 'name' => 'Espírito Santo', 'uf' => 'ES']);
            State::updateOrCreate(['id' => 31, 'name' => 'Minas Gerais', 'uf' => 'MG']);
            State::updateOrCreate(['id' => 33, 'name' => 'Rio de Janeiro', 'uf' => 'RJ']);
            State::updateOrCreate(['id' => 35, 'name' => 'São Paulo', 'uf' => 'SP']);
            State::updateOrCreate(['id' => 41, 'name' => 'Paraná', 'uf' => 'PR']);
            State::updateOrCreate(['id' => 42, 'name' => 'Santa Catarina', 'uf' => 'SC']);
            State::updateOrCreate(['id' => 43, 'name' => 'Rio Grande do Sul', 'uf' => 'RS']);
            State::updateOrCreate(['id' => 50, 'name' => 'Mato Grosso do Sul', 'uf' => 'MS']);
            State::updateOrCreate(['id' => 51, 'name' => 'Mato Grosso', 'uf' => 'MT']);
            State::updateOrCreate(['id' => 52, 'name' => 'Goiás', 'uf' => 'GO']);
            State::updateOrCreate(['id' => 53, 'name' => 'Distrito Federal', 'uf' => 'DF']);


            $user = User::factory()->create([
                'email'    => 'company@system.com',
                'name'     => 'Moto Táxi Laranjinha',
                'password' => bcrypt(123123123)
            ]);

            $user->assignRole(UserRoles::COMPANY);

            $company = Company::factory()
                ->hasAddress()
                ->create([
                    'user_id'   => $user->id,
                    'name'      => $user->name,
                    'email'     => strtolower($user->email),
                    'cel_phone' => $user->phone
                ]);

            $company->user->update(["document" => $company->document]);

        });
    }
}
