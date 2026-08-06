<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use OwenIt\Auditing\Contracts\Auditable as AuditableContracts;
use \OwenIt\Auditing\Auditable;

class Client extends Model implements AuditableContracts
{
    use HasFactory, SoftDeletes, Auditable;

    protected $fillable = [
        'user_id', 'name',
    ];

    public function user()
    {
        //muitos usuários para um cliente?
        return $this->belongsTo(User::class);
    }
}
