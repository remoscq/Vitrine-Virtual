<?php

namespace App\Http\Middleware;

use App\Enums\UserRoles;
use App\Models\Customer;
use App\Models\Company;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ClientAuth
{
    /**
     * Handle an incoming request.
     *
     * @param Request $request
     * @param Closure $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
        if (Auth::user()) {
            switch (Auth::user()->role) {
                case UserRoles::SUPER_ADMIN:
                {
                    return $next($request);
                }
                case UserRoles::CUSTOMER:
                {
                    if ($customer = Auth::user()->customer) {
                        $request->merge(['model_type' => new Customer()]);
                        $request->merge(['model_id' => $customer->id]);

                        return $next($request);
                    }
                }
                case UserRoles::COMPANY:
                {
                    if ($company = Auth::user()->company) {
                        $request->merge(['model_type' => new Company()]);
                        $request->merge(['model_id' => $company->id]);

                        return $next($request);
                    }
                }
            }
        }

        return response()->json('User does not have the right permissions', 403);
    }
}
