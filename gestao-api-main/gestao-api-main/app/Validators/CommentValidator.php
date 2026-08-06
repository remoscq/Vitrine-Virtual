<?php

namespace App\Validators;

class CommentValidator
{
    use ValidatorTrait;

    protected function rules($data = null)
    {
        return [
            'text' => 'required|string|max:255',
            'rating' => 'required|integer|between:0,5'
        ];
    }
}
