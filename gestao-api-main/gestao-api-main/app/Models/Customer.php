<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    use HasFactory;

    protected $fillable = [
        "user_id",
        "name",
        "document",
        "cel_phone",
        "email",

    ];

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
}
