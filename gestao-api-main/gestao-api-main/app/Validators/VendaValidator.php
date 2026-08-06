<?php

namespace App\Validators;

use App\Models\Venda;
use Illuminate\Validation\Rule;

class VendaValidator
{
    use ValidatorTrait;

    protected function rules($data = null)
    {
        return [
            'clients_id' => 'required|string',
            'companies_id' => 'required|exists:companies,id',
            //acho que pode ter um erro aqui rs
            'product_service_id' => 'required|exists:products_services,id'
        ];
    }
}
