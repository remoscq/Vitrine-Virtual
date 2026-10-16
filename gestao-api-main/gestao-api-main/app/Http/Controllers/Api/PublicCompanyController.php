<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicCompanyResource;
use App\Models\Company;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Validator;

/**
 * Listagem PÚBLICA de empresas por cidade, para a vitrine web.
 *
 * Rota própria, e não GET /companies aberto: aquela rota devolve o modelo
 * inteiro (documento, e-mail, user_id) e aceita filtros arbitrários pela query
 * string (where[], like[], search[] em qualquer coluna) -- aberta, permitiria
 * varrer a base por CPF. Aqui o único filtro é a cidade, e os campos são os
 * de PublicCompanyResource.
 */
class PublicCompanyController extends Controller
{
    const PER_PAGE = 24;

    public function index(Request $request)
    {
        try {
            $data = Validator::make($request->all(), [
                'city_id' => 'required|integer|exists:cities,id',
                'page'    => 'sometimes|integer|min:1',
            ])->validate();
        } catch (ValidationException $v) {
            return $this->error($v->errors(), 422);
        }

        // SoftDeletes já tira as empresas desativadas (deleted_at), que são as
        // mesmas que o login recusa como "cadastro desativado".
        $companies = Company::query()
            ->whereHas('address', fn ($query) => $query->where('city_id', $data['city_id']))
            ->with('address:id,personable_id,personable_type,neighborhood')
            ->orderBy('name')
            ->orderBy('id')
            ->paginate(self::PER_PAGE, ['id', 'name', 'instagram', 'cel_phone']);

        return PublicCompanyResource::collection($companies);
    }
}
