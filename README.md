# Vitrine Virtual

Vitrine de produtos e serviços de comerciantes locais.

| Pasta | O que é |
|---|---|
| [`gestao-app-main/gestao-app-main`](gestao-app-main/gestao-app-main/README.md) | App Android (React Native) |
| [`gestao-api-main/gestao-api-main`](gestao-api-main/gestao-api-main/README.md) | API REST (Laravel), roda localmente em Docker |

## Começando

Com Docker, Node 22, JDK 17 e o Android SDK instalados (detalhes no [README do app](gestao-app-main/gestao-app-main/README.md#pré-requisitos)), e um celular conectado via USB ou um emulador:

```bash
./scripts/api.sh   # sobe a API e popula o banco na primeira vez
./scripts/app.sh   # instala as dependências, sobe o Metro e roda o app
```

Usuários de teste (senha `123123123`): `company@system.com` e `admin@system.com`.
