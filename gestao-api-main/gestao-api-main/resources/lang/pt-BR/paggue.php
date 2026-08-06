<?php

return [
    'error' => [
        'auth'     => [
            'error'           => 'Falha ao se autenticar com a Integração.',
            'unauthenticated' => 'Você precisa se autenticar.'
        ],
        'devices'  => [
            'list_error' => 'Falha ao buscar maquininhas na Integração.',
        ],
        'client'  => [
            'bill_payment' => [
                'error' => 'Falha ao criar pagamento de contas na Integração.',
                'search_error' => 'Falha ao buscar pagamento de conta na Integração.'
            ],
            'bank' => [
                'error' => 'Falha ao buscar bancos na Integração.'
            ]
        ],
        'billing_orders' => [
            'store_error' => 'Falha ao criar Pix na Integração.'
        ],
        'balance'  => [
            'error' => 'Falha ao buscar o saldo na Integração.',
        ],
        'extracts' => [
            'error' => 'Falha ao buscar o extrato na Integração.',
        ],
        'cashout'  => [
            'error' => 'Falha ao realizar pagamento na Integração.',
        ]
    ]
];
