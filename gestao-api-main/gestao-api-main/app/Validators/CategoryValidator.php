<?php

namespace App\Validators;

class CategoryValidator
{
    use ValidatorTrait;

    protected function rules($data = null)
    {
        return [
            'name' => 'required|string',
            'description' => 'nullable|string'
        ];
    }
}
