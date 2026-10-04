<?php

namespace Database\Seeders;

use App\Enums\UserRoles;
use App\Models\Company;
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
        // Depende do StatesSeeder e do CitiesSeeder (ver app:refresh)
        DB::transaction(function () {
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

        $this->call(ProductsServicesSeeder::class);
    }
}
