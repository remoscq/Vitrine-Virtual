<?php

namespace App\Validators;

class ProductsServicesValidator
{

    use ValidatorTrait;

    protected function rules($data = null)
    {
        return [
            'name'          => 'required|string',
            'description'   => 'required|string',
            'value'         => 'required|numeric',
            'quantity'      => 'required|numeric',
            'company_id'    => 'required|exists:companies,id',
            'category_id'   => 'required|exists:categories,id',
            'image'         => 'string|nullable',
            'state_id'      => 'required|numeric|exists:states,id',
            'city_id'       => 'required|numeric|exists:cities,id',
        ];
    }
}
