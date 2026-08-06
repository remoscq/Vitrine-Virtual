<?php

namespace App\Models;

use App\Enums\SettingEnum;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use OwenIt\Auditing\Auditable;
use OwenIt\Auditing\Contracts\Auditable as AuditableContracts;

class Setting extends Model implements AuditableContracts
{
    use HasFactory, Auditable;

    protected $fillable = ['key', 'value'];
    const PRIVATE_KEYS = [];

    public static function Config()
    {
        return Setting::convertBoolean(Setting::all());
    }

    private static function convertBoolean($settings)
    {
        $object = new \stdClass();

        $array = [];

        foreach ($settings as $value) {
            $item = [];
            if ($value->key == 'true' || $value->value == 'false' || $value->value == '0' || $value->value == '1') {
                $item[$value->key] = ($value->value == 'true' || $value->value == '1');
            } else {
                $item[$value->key] = $value->value;
            }
            $array[] = $item;
        }

        foreach ($array as $value) {
            foreach ($value as $key => $item) {
                $object->$key = $item;
            }
        }

        return $object;
    }
}
