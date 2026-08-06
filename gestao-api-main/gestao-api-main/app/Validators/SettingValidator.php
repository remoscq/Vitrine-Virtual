<?php

namespace App\Validators;

class SettingValidator
{
    use ValidatorTrait;

    protected function rules ($data = null)
    {
        return [
            '*.*.value' => 'required',
        ];
    }
}
