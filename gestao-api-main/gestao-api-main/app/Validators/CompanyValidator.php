<?php

namespace App\Validators;

use App\Models\Company;
use Illuminate\Validation\Rule;

class CompanyValidator
{
    use ValidatorTrait;

    protected function rules($data = null)
    {
        $id      = $data['id'] ?? null;
        $user_id = $id ? Company::find($id)->user_id : null;

        return [
            'name'           => 'required|max:255',
            'legal_name'     => 'required|max:255',
            'password'       => 'required|max:255',

            'address'              => 'required|array',
            'address.zip_code'     => 'required',
            'address.street'       => 'required|max:255',
            'address.house_number' => 'required|numeric',
            'address.neighborhood' => 'required|max:255',
            'address.state_id'     => 'required|numeric|exists:states,id',
            'address.city_id'      => 'required|numeric|exists:cities,id',
            'address.complement'   => 'nullable|max:255',
            'address.observation'  => 'nullable|max:255',

            'document'  => [
                'required', 'cpf_cnpj',
                Rule::unique('companies', 'document')->ignore($id),
            ],
            'email'     => [
                'required', 'email',
                Rule::unique('companies', 'email')->ignore($id),
            ],
            'cel_phone' => [
                'required',
                Rule::unique('companies', 'cel_phone')->ignore($id),
                Rule::unique('users', 'phone')->where(function ($query) use ($data, $id) {
                    return $query->where('id', '!=', isset($id) ?? Company::find($id)->user_id);
                })->ignore($user_id),
            ]
        ];
    }
}
