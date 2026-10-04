<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Empresa como aparece na vitrine PÚBLICA (sem login).
 *
 * Lista fechada de campos, de propósito: o modelo Company tem documento (CPF
 * de quem é pessoa física/MEI), e-mail, user_id e endereço completo, e nada
 * disso pode sair numa rota aberta. Ao precisar de um campo novo aqui, ele
 * tem de ser adicionado à mão -- nunca devolva o modelo inteiro.
 *
 * O celular sai como `whatsapp`: é o mesmo dado que o app já mostra a quem
 * está logado, no detalhe do produto, para o botão de WhatsApp.
 */
class PublicCompanyResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'           => $this->id,
            'name'         => $this->name,
            'neighborhood' => $this->address?->neighborhood,
            'instagram'    => $this->instagram,
            'whatsapp'     => $this->cel_phone,
        ];
    }
}
