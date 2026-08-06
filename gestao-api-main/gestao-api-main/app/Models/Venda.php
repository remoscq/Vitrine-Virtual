<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Venda extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'clents_id',
        'companies_id',
        'product_service_id',
        'observations',
        'star',

    ];

    public function company(){
        //fiquei na duvida aqui, uma venda pode ter mais de um produto? creio que sim
        //mas neste caso como vamos colocar na tabela?
        return $this->hasOne(Company::class, 'company_id');
    }

    public function client(){
        return $this->hasOne(Client::class, 'client_id');
    }
}
