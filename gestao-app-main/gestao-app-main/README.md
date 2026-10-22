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
| Android SDK | Platform 36, Build-Tools 36, NDK 29.0.14206865, CMake |
| Docker | Com o plugin Compose, para a API |

O SDK, a plataforma e o NDK podem ser instalados pelo Android Studio (SDK Manager). O script procura o SDK em `$ANDROID_HOME` ou em `~/Android/Sdk`.

## Rodando do zero

Na raiz do repositório, com um celular conectado via USB ou um emulador criado no Android Studio:

```bash
./scripts/dev.sh   # sobe a API (com seed na primeira vez) e roda o app
```

O `dev.sh` roda o `./scripts/api.sh` e depois o `./scripts/app.sh`, que também podem ser usados separadamente. O `app.sh`:

1. confere Node, JDK e Android SDK;
2. cria o `.env` apontando para a API desta máquina (`http://<seu IP>:8000/api`; respeita `APP_PORT`);
3. roda `yarn install`;
4. escolhe o dispositivo: o celular conectado, senão o emulador aberto, senão o primeiro AVD;
5. compila só para a arquitetura desse dispositivo;
6. sobe o Metro e já monta o bundle JavaScript;
7. se precisar abrir o emulador, primeiro libera a memória do Gradle e só então o abre;
8. instala e abre o app. `Ctrl+C` encerra o Metro; a API e o emulador continuam abertos.

A primeira build leva de 4 a 10 minutos, dependendo da máquina; as seguintes, menos de 1 minuto.

**Memória:** a primeira build com o emulador pede bastante RAM. Em máquinas com 16 GB, feche o navegador e outros programas pesados.

Usuários de teste (senha `123123123`): `company@system.com` (empresa demo, com produtos) e `admin@system.com` (super admin).

## Windows

No Windows os scripts são em PowerShell: `.\scripts\dev.ps1` (com `-Reset` e `-Down`), `.\scripts\api.ps1` e `.\scripts\app.ps1`. Fazem o mesmo que as versões `.sh`, que não funcionam no Windows (nem pelo Git Bash).

### Preparando a máquina (uma vez)

1. Instale as ferramentas (PowerShell):

   ```powershell
   winget install Git.Git
   winget install OpenJS.NodeJS.LTS
   winget install Microsoft.OpenJDK.17
   winget install Google.AndroidStudio
   winget install Docker.DockerDesktop
   ```

2. **Android Studio → SDK Manager**:
   - aba *SDK Platforms*: **Android 16 (API 36)**;
   - aba *SDK Tools*, com "Show Package Details" marcado: **Build-Tools 35.0.0**, **NDK (Side by side) 29.0.14206865**, **Android Emulator** e **Platform-Tools**.

   Depois, no **Device Manager**, crie um emulador (ex.: Pixel 7, API 35).

   O CMake 3.22.1 do SDK traz o ninja 1.10, que não aceita caminhos com mais de 260 caracteres, mesmo com os caminhos longos ativados (passo 3). A build nativa gera caminhos assim, então troque-o pelo 1.12.1 (o original fica salvo como `.bak`):

   ```powershell
   $bin = "$env:LOCALAPPDATA\Android\Sdk\cmake\3.22.1\bin"
   Invoke-WebRequest https://github.com/ninja-build/ninja/releases/download/v1.12.1/ninja-win.zip -OutFile "$env:TEMP\ninja-win.zip" -UseBasicParsing
   Expand-Archive "$env:TEMP\ninja-win.zip" "$env:TEMP\ninja" -Force
   Copy-Item "$bin\ninja.exe" "$bin\ninja-1.10.2.exe.bak"
   Copy-Item "$env:TEMP\ninja\ninja.exe" "$bin\ninja.exe" -Force
   & "$bin\ninja.exe" --version   # 1.12.1
   ```

   Se a pasta `cmake\3.22.1` não existir, instale antes o **CMake 3.22.1** na aba *SDK Tools*.

3. Em um **PowerShell como administrador**:

   ```powershell
   # Caminhos longos: a build nativa gera caminhos com mais de 260 caracteres
   New-ItemProperty -Path HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem -Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force
   git config --system core.longpaths true
   # Yarn
   corepack enable
   # Aceleração do emulador (pede reinicialização)
   Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform
   ```

4. Em um PowerShell comum, libere a execução de scripts locais (o padrão do Windows bloqueia todos):

   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```

5. Abra o **Docker Desktop** uma vez e espere ele terminar a configuração (usa o WSL2).

6. Reinicie o Windows.

### Rodando

Clone numa **pasta curta**, para deixar folga no limite de caminhos do Windows:

```powershell
git clone git@github.com:viniciusdevnas/Vitrine-Virtual.git C:\dev\vitrine
cd C:\dev\vitrine
.\scripts\dev.ps1
```

Quem já tinha um clone feito antes de o repositório ter o `.gitattributes` deve clonar de novo. Nesse clone antigo, os patches e scripts podem ter ficado com quebras de linha do Windows (CRLF), e o `yarn install` falha ao aplicar os patches.

### Celular no Windows

- Celulares Samsung precisam do **Samsung Android USB Driver** (site da Samsung) para o `adb` enxergar o aparelho. Outras marcas: driver do fabricante ou o "Google USB Driver" do SDK Manager.
- Na primeira vez, o **Firewall do Windows** pergunta se libera o acesso do Docker. Permita em **redes privadas**, senão o celular não alcança a API pelo Wi-Fi.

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

O `react-native-dotenv` grava esses valores no bundle, e o Metro guarda o bundle em cache. Depois de mudar o `.env`, encerre o Metro, apague o cache e suba o Metro de novo:

```bash
rm -rf "${TMPDIR:-/tmp}/metro-cache" && yarn start                   # Linux e macOS
Remove-Item -Recurse -Force "$env:TEMP\metro-cache"; yarn start      # Windows (PowerShell)
```

`yarn start --reset-cache` faz o mesmo, mas no Windows costuma falhar com `EMFILE: too many open files` quando o cache é grande.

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
| Login falha com `Network Error` | A API está fora do ar (`./scripts/api.sh`), o IP da máquina mudou (apague o `.env` para recriá-lo e limpe o cache do Metro, veja [Configuração](#configuração-env)) ou o celular não está no mesmo Wi-Fi. |
| Instalação parada em "Instalando no dispositivo", ou `InstallException` | Há um aviso do Play Protect ou de instalação via USB esperando na tela do celular. |
| "Fast Refresh disconnected" | O app perdeu a conexão de recarga com o Metro. Recarregue o app (R duas vezes no emulador, ou sacudir o celular → Reload). |
| Emulador lento, com "System UI isn't responding" | O AVD está sem aceleração de vídeo. No Android Studio: Device Manager → editar o AVD → Graphics: Hardware. |
| `adb devices` não lista o celular | A depuração USB está desligada, ou o aviso de autorização não foi aceito. |
| Windows: `ninja: error: ... Filename longer than 260 characters` | O ninja do SDK é anterior ao 1.12. Troque-o (veja o passo 2 do setup no Windows) e apague `android\app\.cxx` antes de compilar de novo. |
| App fecha logo ao abrir, com "Unable to load script" no logcat | O app abriu antes de o Metro responder. Com o Metro rodando, abra o app de novo. |
