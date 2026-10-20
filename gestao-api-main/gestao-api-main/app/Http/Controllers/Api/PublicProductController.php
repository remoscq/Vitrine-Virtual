<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicProductResource;
use App\Models\ProductsServices;

// Detalhe PÚBLICO de produto, com a loja e os comentários. Campos em PublicProductResource.
class PublicProductController extends Controller
{
    const MAX_COMMENTS = 50;

    public function show($id)
    {
        // whereHas('company') ignora produtos de empresas desativadas.
        $product = ProductsServices::whereHas('company')
            ->with([
                'category:id,name',
                'city:id,name',
                'state:id,uf',
                'company.address:id,personable_id,personable_type,neighborhood',
                'comments' => fn ($query) => $query->with('user:id,name')->latest()->limit(self::MAX_COMMENTS),
            ])
            ->find($id);

        if (!$product) {
            return $this->error('Produto não encontrado', 404);
        }

        return new PublicProductResource($product);
    }
}
