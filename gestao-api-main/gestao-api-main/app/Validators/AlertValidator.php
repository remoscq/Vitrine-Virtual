<?php

namespace App\Validators;

class AlertValidator
{
    use ValidatorTrait;

    protected function rules($data = null)
    {
        return [
            'type' => 'required',
            'title' => 'required|string',
            'text' => 'required|string',
            'date_begin' => 'required|date|before:date_end',
            'date_end' => 'required|date|after:date_begin',
            'description' => 'nullable|string'
        ];
    }
}
