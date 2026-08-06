<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;


class ProductsServices extends Model
{
    use HasFactory, SoftDeletes;
    protected  $fillable = [
        'name',
        'value',
        'description',
        'quantity',
        'company_id',
        'category_id',
        'reputation_id',
        'img_url',
        'rating',
        'state_id',
        'city_id'
    ];

    public function company(){
        return $this->belongsTo(Company::class, 'company_id');
    }

    public function comments(){
        return $this->morphMany(Comment::class, 'commentable');
    }

    public function category()
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function city()
    {
        return $this->hasOne(City::class, 'id', 'city_id');
    }

    public function state()
    {
        return $this->hasOne(State::class, 'id', 'state_id');
    }
}
