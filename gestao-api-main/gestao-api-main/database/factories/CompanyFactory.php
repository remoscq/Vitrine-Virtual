<?php

namespace Database\Factories;

use App\Models\Company;
use App\Models\User;
use App\Utils\Helpers;
use Illuminate\Database\Eloquent\Factories\Factory;

class CompanyFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Company::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        $document = rand() % 2 == 0 ? $this->faker->cnpj(false) : $this->faker->cpf(false);
        return [
            'name'         => $this->faker->name,
            'legal_name'   => $this->faker->name,
            'user_id'      => User::factory()->create()->id,
            'document'     => $document,
            'legal_entity' => Helpers::legalEntity($document),
            'phone'        => Helpers::sanitizeString($this->faker->phoneNumber),
            'email'        => $this->faker->safeEmail
        ];
    }
}
