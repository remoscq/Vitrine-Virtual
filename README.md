# Vitrine Virtual

Vitrine de produtos e serviços de comerciantes locais.

| Pasta | O que é |
|---|---|
| [`gestao-app-main/gestao-app-main`](gestao-app-main/gestao-app-main/README.md) | App Android (React Native) |
| [`gestao-api-main/gestao-api-main`](gestao-api-main/gestao-api-main/README.md) | API REST (Laravel), roda localmente em Docker |

## Como as peças se conectam

![Diagrama: o computador roda o Metro, o Gradle e a API no Docker; o celular recebe o app e o JavaScript pelo cabo USB e acessa a API pelo Wi-Fi](docs/img/como-funciona.svg)

- A **API** (Laravel, banco MySQL e um servidor de e-mail de teste) roda em containers do **Docker**.
- O **app** é compilado pelo **Gradle** (com o JDK e o Android SDK) e instalado no celular pelo **adb**, via cabo USB.
- O **Metro** (Node.js) entrega o código JavaScript do app. Ele também vai pelo cabo.
- Já o app acessa a API **pelo Wi-Fi**, no IP do computador. Por isso o celular e o computador precisam estar na mesma rede.

Em vez de um celular, dá para usar um **emulador** do Android. Nesse caso tudo roda no computador, mas é preciso bem mais memória.

## Começando

Siga o guia do seu sistema. Ele parte de uma máquina sem nada instalado e vai até o login no app:

| Sistema | Guia |
|---|---|
| Windows 10 ou 11 | **[docs/windows.md](docs/windows.md)** |
| Linux (Ubuntu) | **[docs/linux.md](docs/linux.md)** |
| macOS | Ainda não testado. Veja a [nota no guia do Linux](docs/linux.md#macos). |

Na primeira vez, conte com 1 a 2 horas, a maior parte em downloads. Depois de tudo pronto, rodar o projeto leva um comando.

## No dia a dia

Os comandos são rodados na pasta do projeto:

| O que fazer | Windows (PowerShell) | Linux e macOS |
|---|---|---|
| Subir a API e rodar o app | `.\scripts\dev.ps1` | `./scripts/dev.sh` |
| Parar a API (mantém os dados) | `.\scripts\dev.ps1 -Down` | `./scripts/dev.sh --down` |
| Recriar o banco do zero (**apaga os dados**) | `.\scripts\dev.ps1 -Reset` | `./scripts/dev.sh --reset` |
| Só a API | `.\scripts\api.ps1` | `./scripts/api.sh` |
| Só o app | `.\scripts\app.ps1` | `./scripts/app.sh` |
| Conferir o ambiente | `.\scripts\verificar.ps1` | os scripts conferem ao começar |

Os scripts usam o celular conectado; sem celular, abrem o emulador. O terminal fica mostrando o log do Metro: **`Ctrl+C` encerra o Metro**, e a API e o emulador continuam abertos.

Usuários de teste (senha `123123123`):

| Usuário | Perfil |
|---|---|
| `company@system.com` | Empresa demo, com produtos |
| `admin@system.com` | Super admin |

Os e-mails que a API envia (como o de recuperação de senha) não saem do computador: aparecem em http://localhost:8025.

Algo deu errado? Cada guia tem uma seção de problemas comuns: [Windows](docs/windows.md#problemas-comuns) e [Linux](docs/linux.md#problemas-comuns).

## Mais documentação

- [README do app](gestao-app-main/gestao-app-main/README.md): stack, configuração do `.env` e comandos do React Native.
- [README da API](gestao-api-main/gestao-api-main/README.md): stack, estrutura do código, seeds e uso do Docker.
