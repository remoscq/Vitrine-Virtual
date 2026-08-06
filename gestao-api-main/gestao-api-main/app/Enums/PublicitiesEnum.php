<?php

namespace App\Enums;

abstract class PublicitiesEnum
{
    const PUBLICITIES_TYPES = [
        'LARGE'     => 0,
        'MEDIUM'    => 1,
        'SMALL'     => 2
    ];

    const PUBLICITIES_TYPES_LABELS = [
        0 => 'Grande',
        1 => 'Média',
        2 => 'Pequena'
    ];
}

