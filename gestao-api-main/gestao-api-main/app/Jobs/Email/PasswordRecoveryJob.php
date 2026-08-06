<?php

namespace App\Jobs\Email;

use App\Mail\ResetEmail;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class PasswordRecoveryJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $code;
    public $user;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct (User $user, $code)
    {
        $this->code = $code;
        $this->user     = $user;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle ()
    {
        $data = [
            'template_title' => 'Redefinição de senha',
            'text' => 'Você solicitou a redefinição de sua senha. Informe o código mostrado abaixo no aplicativo Vitrine Virtual e siga os próximos passos por lá!',
            'token' => $this->code,
        ];

        Mail::to($this->user)
            ->locale('pt-BR')
            ->send(new ResetEmail($data));

    }
}
