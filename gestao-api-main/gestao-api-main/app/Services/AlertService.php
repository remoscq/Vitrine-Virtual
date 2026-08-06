<?php

namespace App\Services;

use App\Models\Alert;
use App\Validators\AlertValidator;

class AlertService
{
    use ServiceTrait;

    public function model()
    {
        return new Alert();
    }

    public function validationRules()
    {
        return new AlertValidator();
    } 
}
