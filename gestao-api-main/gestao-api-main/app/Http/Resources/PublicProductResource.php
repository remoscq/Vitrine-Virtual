<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

// Produto na vitrine pública. Lista fechada de campos: nunca devolver o modelo inteiro.
class PublicProductResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'          => $this->id,
            'name'        => $this->name,
            'description' => $this->description,
            'value'       => $this->value, // em centavos, como no resto da API
            'img_url'     => $this->img_url,
            'rating'      => $this->rating,
            'category'    => $this->category?->name,
            'city'        => $this->city?->name,
            'state'       => $this->state?->uf,
            'company'     => new PublicCompanyResource($this->whenLoaded('company')),
            'comments'    => PublicCommentResource::collection($this->whenLoaded('comments')),
        ];
    }
}
