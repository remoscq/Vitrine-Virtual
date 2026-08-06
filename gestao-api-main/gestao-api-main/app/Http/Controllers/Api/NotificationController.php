<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ControllerTrait;
use App\Models\UserDeviceToken;
use App\Utils\CloudMessaging;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    use ControllerTrait;

    public function __construct()
    {
        $this->middleware('permission:send-notification')->only('sendNotification');
    }

    public function sendNotification (Request $request)
        {
            try {
                $notification = [
                    'title' => $request->get('title'),
                    'body'  => $request->get('message')
                ];

                $tokens = UserDeviceToken::all()->map(function ($device) {
                    return $device->token;
                });

                CloudMessaging::send($notification, $tokens);
            } catch (\Exception $e) {
                dd($e);
            }
        }

}
