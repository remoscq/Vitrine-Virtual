<?php

namespace App\Services;

use App\Models\Comment;
use App\Validators\CommentValidator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CommentService
{
    use ServiceTrait;

    // atualizar a avaliação do produto assim que for feito um comentário.

    public function model()
    {
        return new Comment();
    }

    // Escrita: só o autor (ou o admin) altera ou exclui o comentário.
    protected function writableModel()
    {
        $user = Auth::user();

        return $user->isSuperAdmin() ? new Comment() : Comment::where('user_id', $user->id);
    }

    public function update (Request $request, $id = null)
    {
        $result = null;

        DB::transaction(function () use ($request, &$result, $id) {
            $result = $this->writableModel()->findOrFail($id);

            $this->validationRules()->validate(array_merge(['id' => $id], $request->all()));

            // Autor não muda.
            $result->update($request->only(['text', 'rating']));
            $result->refresh();
        });

        return $result->load($this->relationships());
    }

    public function destroy (Request $request, $id = null)
    {
        $result = null;

        DB::transaction(function () use (&$result, $id) {
            $result = $this->writableModel()->findOrFail($id);
            $result->delete();
        });

        return $result;
    }

    public function validationRules()
    {
        return new CommentValidator();
    }
}
