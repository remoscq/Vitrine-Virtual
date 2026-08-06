<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $data->template_title ?? 'Email Title' }}</title>
</head>
<body style="font-family: 'Arial', sans-serif; background-color: #f4f4f4; color: #333; padding: 20px;">

<div style="max-width: 600px; margin: 0 auto; background-color: #fff; border-radius: 10px; overflow: hidden; box-shadow: 0 0 10px rgba(0,0,0,0.1);">

    <div style="padding: 20px; text-align: center; background-color: #17378e; color: #fff;">
        <h1>{{ $data->template_title ?? 'Email Title' }}</h1>
    </div>

    <div style="padding: 20px;">
        <p>{{ $data->text ?? 'Hello, this is the email text.' }}</p>

        @isset($data->token)
            <p style="font-size: 16px; font-weight: bold">{{ $data->token }}</p>
        @endisset

        @isset($data->button_text)
            <a href="{{ $data->button_url ?? '#' }}" style="display: inline-block; padding: 10px 20px; background-color: #17378e; color: #fff; text-decoration: none; border-radius: 5px;">
                {{ $data->button_text }}
            </a>
        @endisset
    </div>

</div>

</body>
</html>
