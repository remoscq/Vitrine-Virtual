<?php

namespace Database\Factories;

use App\Models\City;
use App\Models\Address;
use App\Models\State;
use App\Utils\Helpers;
use Faker\Provider\pt_BR\Company;
use Faker\Provider\pt_BR\Person;
use Illuminate\Database\Eloquent\Factories\Factory;

class AddressFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Address::class;

    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition ()
    {
        $this->faker->addProvider(new Person($this->faker));
        $this->faker->addProvider(new Company($this->faker));

        // Reaproveita estado/cidade reais quando existem, para não criar estados
        // falsos que duplicam UFs e quebram o CitiesSeeder
        $state = State::inRandomOrder()->first() ?? State::factory()->create();
        $city  = City::where('state_id', $state->id)->inRandomOrder()->first()
            ?? City::factory()->create(['state_id' => $state->id]);

        return [
            'zip_code'     => Helpers::sanitizeString($this->faker->postcode),
            'street'       => $this->faker->streetName,
            'house_number' => rand(1, 2000),
            'neighborhood' => $this->faker->name,
            'state_id'     => $state->id,
            'city_id'      => $city->id
        ];
    }
}
