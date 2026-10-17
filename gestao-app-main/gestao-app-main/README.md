# App Vitrine Virtual

App React Native (Android) da Vitrine Virtual. Consome a API da pasta [`gestao-api-main`](../../gestao-api-main/gestao-api-main/README.md).

## Stack

- **React Native 0.87** (New Architecture) e **React 19**
- **React Navigation 7** (stack e bottom tabs)
- **Firebase Cloud Messaging** (`@react-native-firebase` 26, API modular) para push
- **axios** para a API; a URL vem do `.env` via `react-native-dotenv`

Só o Android foi validado. A pasta `ios/` existe, mas não é testada.

## Pré-requisitos

| Ferramenta | Versão |
|---|---|
| Node.js | 22 a 25 (ver `.node-version`) |
| Yarn | 1.22 (`corepack enable` instala) |
| JDK | 17 |
| Android SDK | Platform 36, Build-Tools 35, NDK 29.0.14206865 |
| Docker | Com o plugin Compose, para a API |

O SDK, a plataforma e o NDK podem ser instalados pelo Android Studio (SDK Manager). O script procura o SDK em `$ANDROID_HOME` ou em `~/Android/Sdk`.

## Rodando do zero

Na raiz do repositório, com um celular conectado via USB ou um emulador criado no Android Studio:

```bash
./scripts/api.sh   # sobe a API em Docker e popula o banco na primeira vez
./scripts/app.sh   # instala as dependências, sobe o Metro e roda o app
```

O `app.sh`:

- confere Node, JDK e Android SDK;
- cria o `.env` apontando para a API desta máquina (`http://<seu IP>:8000/api`);
- roda `yarn install`;
- abre o primeiro emulador disponível se não houver celular conectado;
- sobe o Metro e instala o app (`yarn android`). Ctrl+C encerra o Metro.

A primeira build leva de 7 a 10 minutos; as seguintes, 1 a 2 minutos.

Usuários de teste (senha `123123123`): `company@system.com` (empresa demo, com produtos) e `admin@system.com` (super admin).

## Celular via USB

1. **Configurações → Sobre o telefone → Informações do software**: toque 7 vezes em "Número de compilação".
2. **Opções do desenvolvedor**: ative **Depuração USB**.
3. Conecte o cabo e aceite "Permitir depuração USB" na tela do celular.
4. O celular precisa estar **na mesma rede Wi-Fi** do computador, porque é por ela que o app acessa a API. O Metro vai pelo cabo.

**Google Play Protect:** a cada APK de debug novo, o celular pode perguntar se quer enviar o app para verificação, e a instalação fica parada até a resposta. Escolha "Não enviar". Para não ver mais o aviso, desative **Opções do desenvolvedor → Verificar apps via USB**.

## Configuração (`.env`)

```
API_URL_DEV=http://192.168.0.10:8000/api   # usada no build de debug
API_URL_PROD=https://...                   # usada no build de release
```

O `react-native-dotenv` guarda o valor em cache. Depois de mudar o `.env`, reinicie o Metro com `yarn start --reset-cache`.

## Comandos

```bash
yarn start            # Metro
yarn android          # build de debug e instalação no dispositivo
yarn lint             # ESLint
yarn android:clear    # apaga os caches de build do Gradle
```

## Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| Tela vermelha "Unable to load script" | O Metro não está rodando. Rode `./scripts/app.sh` ou `yarn start` e recarregue o app. |
| Login falha com `Network Error` | A API está fora do ar (`./scripts/api.sh`), o IP da máquina mudou (apague o `.env` para recriá-lo) ou o celular não está no mesmo Wi-Fi. |
| `InstallException` / `ShellCommandUnresponsiveException` | Há um aviso do Play Protect ou de instalação via USB esperando na tela do celular. |
| `adb devices` não lista o celular | A depuração USB está desligada, ou o aviso de autorização não foi aceito. |
