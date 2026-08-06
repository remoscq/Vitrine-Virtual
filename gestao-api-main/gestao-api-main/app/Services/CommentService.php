<?php

namespace App\Services;

use App\Models\Comment;
use App\Validators\CommentValidator;

class CommentService
{
    use ServiceTrait;

    // atualizar a avaliação do produto assim que for feito um comentário.

    public function model()
    {
        return new Comment();
    }

    public function validationRules()
    {
        return new CommentValidator();
    }
}
