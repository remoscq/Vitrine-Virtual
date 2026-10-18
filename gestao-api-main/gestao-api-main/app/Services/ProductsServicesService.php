<?php

namespace App\Services;

use App\Models\ProductsServices;
use App\Utils\Helpers;
use App\Validators\CommentValidator;
use App\Validators\ProductsServicesValidator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Kreait\Firebase\Factory;
class ProductsServicesService
{
    use ServiceTrait;

    public function model()
    {
        if (Auth::user()->isCustomer() || Auth::user()->isCompany()) {
            return new ProductsServices();
        }
        if ($this->modelType && $this->parentId) {
            return $this->modelType::findOrFail($this->parentId)->productsServices();
        } else {
            return new ProductsServices();
        }
    }

    // Escrita: lojista só altera produtos da própria empresa.
    protected function writableModel()
    {
        $user = Auth::user();

        if ($user->isSuperAdmin()) {
            return $this->model();
        }

        $companyId = $user->isCompany() ? $user->company?->id : null;

        return ProductsServices::where('company_id', $companyId ?? 0);
    }

    public function index (Request $request)
    {
        $result = Helpers::indexQueryBuilder($request, [], $this->model());
        $resourceCollection = $this->resourceCollection();
        return new $resourceCollection($result);
    }

    public function store (Request $request)
    {
        $result = null;

        $company = $this->modelType::find($this->parentId);
        $request->merge(['company_id' => $company->id]);

        DB::transaction(function () use ($request, &$result) {
            $this->validationRules()->validate($request->all());

            $result = $this->model()->create($request->all());

            if ($imageBase64 = $request->input('image')) {
                $storage = (new Factory())
                    ->withServiceAccount(__DIR__.'/firebase-credentials.json')
                    ->withDefaultStorageBucket('appuneb.appspot.com')
                    ->createStorage();

                $extension = explode('/', mime_content_type($imageBase64))[1];

                $imageData = base64_decode(explode( ',', $imageBase64)[1]);
                $fileName = uniqid(rand(), true).'.'.$extension;

                $storage->getBucket()
                    ->upload($imageData, [
                        'name' => $fileName
                    ]);

                $imageUrl = $storage->getBucket()
                    ->object($fileName)
                    ->signedUrl(new \DateTime('2030-12-31T23:59:59'));

                $result->img_url = $imageUrl;

                $result->save();
            }

            $result->refresh();
        });

        return $result->load($this->relationships());
    }

    public function update (Request $request, $id = null)
    {
        $result = null;

        DB::transaction(function () use ($request, &$result, &$id) {

            $result = $this->writableModel()->findOrFail($id);

            // Só o admin troca o dono do produto.
            if (!Auth::user()->isSuperAdmin()) {
                $request->merge(['company_id' => $result->company_id]);
            }

            $this->validationRules()->validate(array_merge(['id' => $id], $request->all()));

            $result->update($request->all());

            if ($imageBase64 = $request->input('image')) {
                $storage = (new Factory())
                    ->withServiceAccount(__DIR__.'/firebase-credentials.json')
                    ->withDefaultStorageBucket('appuneb.appspot.com')
                    ->createStorage();

                $extension = explode('/', mime_content_type($imageBase64))[1];

                $imageData = base64_decode(explode( ',', $imageBase64)[1]);
                $fileName = uniqid(rand(), true).'.'.$extension;

                $storage->getBucket()
                    ->upload($imageData, [
                        'name' => $fileName
                    ]);

                $imageUrl = $storage->getBucket()
                    ->object($fileName)
                    ->signedUrl(new \DateTime('2030-12-31T23:59:59'));

                $result->img_url = $imageUrl;

                $result->save();
            }

            $result->refresh();
        });

        return $result->load($this->relationships());
    }

    public function destroy (Request $request, $id = null)
    {
        $result = null;

        DB::transaction(function () use (&$result, &$id) {
            $result = $this->writableModel()->findOrFail($id);
            $result->delete();
        });

        return $result;
    }

    public function show (Request $request, $id = null)
    {
        return $this->model()->with(array_merge($this->relationships(), ['comments', 'comments.user']))
            ->findOrFail($id);
    }

    public function validationRules()
    {
        return new ProductsServicesValidator();
    }

    public function relationships()
    {
        return [
            'company',
            'category',
            'city',
            'state'
        ];
    }

    public function createComment(Request $request, $id)
    {
        DB::transaction(function () use ($request, $id, &$result) {
            $result = $this->model()->findOrFail($id);

            $logged_user = $request->user();
            $request->merge(['user_id' => $logged_user->id]);

            (new CommentValidator)->validate($request->all());

            $result->comments()->create($request->all());

            $rating_avg = $result->comments()->avg('rating');

            $result->update([
                'rating' => $rating_avg
            ]);
        });

        return $result->comments;
    }
};
