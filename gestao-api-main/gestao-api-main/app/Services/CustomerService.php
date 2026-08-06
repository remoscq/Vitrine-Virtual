<?php

namespace App\Services;

use App\Models\Customer;
use App\Validators\CustomerValidator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Enums\UserRoles;

class CustomerService
{
    use ServiceTrait;

    public function model()
    {
        return new Customer();
    }

    public function validationRules()
    {
        return new CustomerValidator();
    }

    protected function relationships()
    {
        return [
            "address", "address.city", "address.state"
        ];
    }

    public function store (Request $request)
    {
        $customer = null;

        DB::transaction(function () use ($request, &$customer) {

            $this->validationRules()->validate($request->all());

            $user = User::create([
                'name'     => $request->name,
                'email'    => strtolower($request->email),
                'phone'    => $request->cel_phone,
                'document' => $request->document,
                'password' => bcrypt($request->password),
                'address'  => $request->address
            ]);
            

            $customer = $this->model()->create(array_merge($request->all(), ['user_id' => $user->id]));


            $customer->address()->create($request->address);

            $user->assignRole(UserRoles::CUSTOMER);

            $this->createCustomerRole($customer);
        });

        return $customer;
    }

    private function createCustomerRole ($customer)
    {
        DB::transaction(function () use ($customer) {

            $guard_api = ['guard_name' => 'api'];

            $role = $customer->roles()->create([
                'name'       => UserRoles::CUSTOMER,
                'guard_name' => $guard_api["guard_name"],
            ]);

            $customerPermissions = $customer->user->roles()->where('name', UserRoles::CUSTOMER)->first()->permissions;

            $customerPermissions = collect($customerPermissions)->pluck('id');

            $role->permissions()->attach($customerPermissions);
        });
    }
}
