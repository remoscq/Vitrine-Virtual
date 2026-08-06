<?php

namespace App\Services;

use App\Models\Venda;
use App\Validators\VendaValidator;

class VendaService {
    
    use ServiceTrait;

    public function model(){
        return new VendaService();
    }

    public function validationRules(){
        return VendaValidator();
    }

}

