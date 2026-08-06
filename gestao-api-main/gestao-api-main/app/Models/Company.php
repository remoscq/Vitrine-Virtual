<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Company extends Model
{
    use HasFactory, SoftDeletes;

    public const ADMIN_ROLE = 'ADMIN';

    protected $fillable = [
        "user_id",
        "legal_name",
        "name",
        "document",
        "cel_phone",
        "legal_entity",
        "email",
        "phone",
        "instagram"
    ];

    public function users()
    {
        return $this->morphMany(User::class, 'model');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function address()
    {
        return $this->morphOne(Address::class, 'personable');
    }

    public function roles()
    {
        return $this->morphMany(Role::class, 'model');
    }

    public function productsServices()
    {
        return $this->hasMany(ProductsServices::class, 'company_id');
    }
}
