<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

// Comentário na vitrine pública: do autor, só o primeiro nome.
class PublicCommentResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id'         => $this->id,
            'text'       => $this->text,
            'rating'     => $this->rating,
            'author'     => $this->user ? Str::before(trim($this->user->name), ' ') : null,
            'created_at' => $this->created_at,
        ];
    }
}
