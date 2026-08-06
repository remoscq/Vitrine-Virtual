<?php

namespace App\Validators;

use App\Enums\AlertEnum;
use App\Enums\PublicitiesEnum;

class PublicityValidator {

    use ValidatorTrait;

    protected function rules($data = null){
        return [
            'url'=>'nullable|url',
            'image' => 'string|required',
            'expiration_date'=>'date|nullable',
            'type' => 'required|in:' . join(',', PublicitiesEnum::PUBLICITIES_TYPES)
        ];
    }
}
