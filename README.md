# Vitrine Virtual

Vitrine de produtos e serviços de comerciantes locais.

| Pasta | O que é |
|---|---|
| [`gestao-app-main/gestao-app-main`](gestao-app-main/gestao-app-main/README.md) | App Android (React Native) |
| [`gestao-api-main/gestao-api-main`](gestao-api-main/gestao-api-main/README.md) | API REST (Laravel), roda localmente em Docker |

## Começando

Com Docker, Node 22, JDK 17 e o Android SDK instalados (detalhes no [README do app](gestao-app-main/gestao-app-main/README.md#pré-requisitos)), e um celular conectado via USB ou um emulador:

```bash
./scripts/dev.sh   # sobe a API (com seed na primeira vez) e roda o app
```

`Ctrl+C` encerra o Metro; a API continua no ar (`./scripts/dev.sh --down` para). `./scripts/dev.sh --reset` recria o banco do zero.

No **Windows**, use `.\scripts\dev.ps1` no PowerShell. A máquina precisa de alguns ajustes antes, descritos na [seção Windows do README do app](gestao-app-main/gestao-app-main/README.md#windows).

Também dá para subir cada parte separadamente: `./scripts/api.sh` só a API, `./scripts/app.sh` só o app (por exemplo, usando a API de outra máquina).

Usuários de teste (senha `123123123`): `company@system.com` e `admin@system.com`.
