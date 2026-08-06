<?php

namespace App\Services;

use App\Models\Publicity;
use App\Validators\PublicityValidator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Kreait\Firebase\Factory;
class PublicityService
{
    use ServiceTrait;

    public function model()
    {
        return new Publicity();
    }

    public function store (Request $request)
    {
        $result = null;

        DB::transaction(function () use ($request, &$result) {
            $this->validationRules()->validate($request->all());

            $result = $this->model()->create($request->all());

            $imageBase64 = $request->input('image');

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

            $result->refresh();
        });

        return $result->load($this->relationships());
    }

    public function update (Request $request, $id = null)
    {
        $result = null;

        DB::transaction(function () use ($request, &$result, &$id) {

            $result = $this->model()->findOrFail($id);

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

    public function validationRules()
    {
        return new PublicityValidator();
    }
};
