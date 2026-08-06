<?php

namespace App\Services;

use App\Enums\UserRoles;
use App\Models\Company;
use App\Models\User;
use Illuminate\Http\Request;
use App\Validators\CompanyValidator;
use Illuminate\Support\Facades\DB;

class CompanyService
{
    use ServiceTrait;

    public function model()
    {
        return new Company();
    }

    public function validationRules()
    {
        return new CompanyValidator();
    }

    protected function relationships()
    {
        return [
            "address", "address.city", "address.state"
        ];
    }

    public function store (Request $request)
    {
        $company = null;

        DB::transaction(function () use ($request, &$company) {

            $this->validationRules()->validate($request->all());

            $user = User::create([
                'name'     => $request->name,
                'email'    => strtolower($request->email),
                'phone'    => $request->cel_phone,
                'document' => $request->document,
                'password' => bcrypt($request->password),
                'address'  => $request->address
            ]);

            $company = $this->model()->create(array_merge($request->all(), ['user_id' => $user->id]));


            $company->address()->create($request->address);

            $user->assignRole(UserRoles::COMPANY);

            $this->createCompanyRole($company);
        });

        return $company;
    }

    public function update (Request $request, $id)
    {
        $company = null;

        DB::transaction(function () use ($request, &$company, &$id) {

            $company = $this->model()->findOrFail($id);

            $this->validationRules()::validate(array_merge(['id' => $id], $request->all()));

            $company->update($request->all());

            $company->user->update($request->all());

            $company->address->update($request->address);
        });

        return $company->load($this->relationships());
    }

    private function createCompanyRole ($company)
    {
        DB::transaction(function () use ($company) {

            $guard_api = ['guard_name' => 'api'];

            $role = $company->roles()->create([
                'name'       => Company::ADMIN_ROLE,
                'guard_name' => $guard_api["guard_name"],
            ]);

            $companyPermissions = $company->user->roles()->where('name', UserRoles::COMPANY)->first()->permissions;

            $companyPermissions = collect($companyPermissions)->pluck('id');

            $role->permissions()->attach($companyPermissions);
        });
    }
}
