<?php

namespace App\Services;

use App\Models\Category;
use App\Validators\CategoryValidator;

class CategoryService
{
    use ServiceTrait;

    public function model()
    {
        return new Category();
    }

    public function validationRules()
    {
        return new CategoryValidator();
    }
}
