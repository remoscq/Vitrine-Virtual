# Rodando no Linux (Ubuntu)

Passo a passo para rodar o projeto num **Ubuntu 24.04** partindo de uma máquina sem nada instalado. Foi validado do zero nessa versão; em outras distribuições, troque o `apt` pelo gerenciador de pacotes dela.

Para entender como a API, o Metro e o celular se conectam, veja o [diagrama no README](../README.md#como-as-peças-se-conectam).

- [Passo 1: abrir o terminal](#passo-1-abrir-o-terminal)
- [Passo 2: acesso ao GitHub e download do projeto](#passo-2-acesso-ao-github-e-download-do-projeto)
- [Passo 3: Node.js e Yarn](#passo-3-nodejs-e-yarn)
- [Passo 4: Java (JDK 17)](#passo-4-java-jdk-17)
- [Passo 5: Android SDK](#passo-5-android-sdk)
- [Passo 6: Docker](#passo-6-docker)
- [Passo 7: celular ou emulador](#passo-7-celular-ou-emulador)
- [Passo 8: conferir o ambiente](#passo-8-conferir-o-ambiente)
- [Passo 9: rodar](#passo-9-rodar)
- [Problemas comuns](#problemas-comuns)

> **Tempo:** na primeira vez, conte com 1 a 2 horas, a maior parte em downloads (Android SDK, dependências do Gradle e imagens do Docker somam mais de 15 GB). Depois de tudo pronto, rodar o projeto leva um comando.

## Passo 1: abrir o terminal

Todos os comandos deste guia são digitados no **Terminal** (`Ctrl+Alt+T`). Os que começam com `sudo` pedem a sua senha.

> **Alguns passos pedem para fechar e abrir o terminal.** Um terminal aberto antes de instalar um programa não enxerga o programa novo.

Ferramentas básicas que o Ubuntu não traz:

```bash
sudo apt update
sudo apt install -y git curl unzip
```

## Passo 2: acesso ao GitHub e download do projeto

O repositório é **privado**. Antes de baixar, peça a quem administra o repositório para adicionar a sua conta do GitHub como colaboradora.

No Linux, o `git clone` por HTTPS pede usuário e senha, e o GitHub **não aceita a senha da conta** ali. O caminho mais simples é uma chave SSH:

1. Gere a chave (aperte Enter para aceitar o local padrão e, se quiser, defina uma senha para ela):

   ```bash
   ssh-keygen -t ed25519 -C "seu-email@exemplo.com"
   ```

2. Mostre a chave **pública** (o arquivo que termina em `.pub`) e copie a linha inteira:

   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

3. No GitHub: foto do perfil → **Settings → SSH and GPG keys → New SSH key**. Dê um título (ex.: "Notebook Ubuntu"), cole a chave no campo *Key* e salve.

4. Teste. Na primeira vez, responda `yes` à pergunta sobre o servidor. O esperado é *"Hi <seu-usuário>! You've successfully authenticated"*:

   ```bash
   ssh -T git@github.com
   ```

5. Baixe o projeto:

   ```bash
   git clone git@github.com:viniciusdevnas/Vitrine-Virtual.git ~/dev/vitrine
   cd ~/dev/vitrine
   ```

No Linux não há limite de tamanho de caminho, então a pasta pode ficar onde você preferir.

Daqui em diante, os comandos dos passos 8 e 9 são rodados **de dentro da pasta do projeto** (`cd ~/dev/vitrine`).

## Passo 3: Node.js e Yarn

O Metro e as dependências do app usam o Node.js (versão 22 a 25) e o Yarn 1.

> **Não instale o Node pelo `apt`.** No Ubuntu 24.04 ele instala o Node 18, que o projeto não aceita. Use o `nvm`, que instala a versão certa só para o seu usuário, sem `sudo`.

1. Instale o `nvm`:

   ```bash
   curl -fsSo- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
   ```

2. **Feche e abra o terminal.**

3. Instale o Node 22 e ative o Yarn (ele vem com o Node, só precisa ser ligado):

   ```bash
   nvm install 22
   corepack enable
   ```

4. Confira: `node -v` deve mostrar `v22.x`, e `yarn -v` deve mostrar `1.22.x`. Na primeira vez, o `yarn` pode perguntar se baixa a versão do projeto: responda `Y`.

## Passo 4: Java (JDK 17)

O Gradle, que compila o app, precisa do JDK 17.

```bash
sudo apt install -y openjdk-17-jdk
```

Confira com `java -version`: a primeira linha deve conter `"17.`. Se aparecer outra versão, você tem mais de um Java instalado. Escolha o 17 com `sudo update-alternatives --config java`.

## Passo 5: Android SDK

O Android SDK traz as ferramentas de compilação do Android e o emulador. Os scripts o procuram em `~/Android/Sdk` (ou onde a variável `ANDROID_HOME` apontar).

Há dois caminhos. O primeiro foi o validado e não precisa de interface gráfica.

### Opção A: só as ferramentas de linha de comando (validada)

1. Baixe as *command-line tools* para a pasta do SDK:

   ```bash
   mkdir -p ~/Android/Sdk/cmdline-tools && cd /tmp
   curl -fLo clt.zip https://dl.google.com/android/repository/commandlinetools-linux-13114758_latest.zip
   unzip -q clt.zip -d ~/Android/Sdk/cmdline-tools
   mv ~/Android/Sdk/cmdline-tools/cmdline-tools ~/Android/Sdk/cmdline-tools/latest
   cd ~/dev/vitrine
   ```

2. Aceite as licenças e instale os componentes. A última linha é a imagem do emulador; pule-a se for usar só o celular. Só o NDK tem cerca de 2 GB:

   ```bash
   SDKM=~/Android/Sdk/cmdline-tools/latest/bin/sdkmanager
   yes | $SDKM --licenses
   $SDKM "platform-tools" "emulator" "platforms;android-36" "build-tools;36.0.0" \
         "ndk;29.0.14206865" "cmake;3.22.1" \
         "system-images;android-35;google_apis;x86_64"
   ```

### Opção B: Android Studio

Se preferir a interface gráfica (não foi testado neste guia):

```bash
sudo snap install android-studio --classic
```

Abra o Android Studio, siga o assistente (*Standard*; o SDK vai para `~/Android/Sdk`) e instale os componentes pelo **SDK Manager**, com a mesma lista da [seção 5.4 do guia do Windows](windows.md#54-android-studio-e-android-sdk). As telas do Android Studio são iguais nos dois sistemas.

### Opcional: `adb` no terminal

Os scripts encontram o SDK sozinhos. Para usar o `adb` direto no terminal (ver logs, listar aparelhos), acrescente ao `~/.bashrc` e abra um terminal novo:

```bash
echo 'export ANDROID_HOME=$HOME/Android/Sdk' >> ~/.bashrc
echo 'export PATH=$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH' >> ~/.bashrc
```

## Passo 6: Docker

A API roda em containers do Docker. Você não precisa instalar PHP nem MySQL.

1. Instale o Docker e o plugin Compose:

   ```bash
   sudo apt install -y docker.io docker-compose-v2
   ```

2. Dê ao seu usuário permissão para usar o Docker sem `sudo`:

   ```bash
   sudo usermod -aG docker $USER
   ```

3. **Saia da sessão e entre de novo** (ou reinicie). A permissão nova só vale depois disso. Fechar o terminal não basta.

4. Confira com `docker info`: deve mostrar os dados do servidor, sem *"permission denied"*.

No Linux, o Docker já sobe sozinho com o sistema. Não há um aplicativo para deixar aberto, como no Windows.

## Passo 7: celular ou emulador

O app roda num celular Android de verdade ou num emulador. **O celular é o caminho mais leve e rápido:** o emulador ocupa vários GB de RAM ao mesmo tempo que a compilação.

### Opção A: celular via USB (recomendado)

1. **Ative as Opções do desenvolvedor.** No celular, abra **Configurações → Sobre o telefone** e toque **7 vezes** em **Número de compilação**. Nos Samsung, ele fica em **Sobre o telefone → Informações do software**. O celular avisa "Modo de desenvolvedor ativado".
2. **Ative a depuração USB.** Em **Configurações → Opções do desenvolvedor** (no fim da lista de Configurações), ligue **Depuração USB**.
3. **Conecte o cabo USB.** No celular, aparece *"Permitir depuração USB?"*. Marque **Sempre permitir neste computador** e toque em **Permitir**. Se o aviso não aparecer, puxe a barra de notificações e mude o modo USB para **Transferência de arquivos**.
4. **Use o mesmo Wi-Fi.** O celular precisa estar na mesma rede Wi-Fi do computador, porque é por ela que o app acessa a API.
5. **Desative a verificação de apps via USB.** Em **Opções do desenvolvedor**, desligue **Verificar apps via USB**. Sem isso, a cada instalação o Google Play Protect pergunta se quer verificar o app, e a instalação fica parada até você responder.

No Linux não é preciso instalar driver. Se o `adb devices` mostrar o celular como `no permissions`, instale as regras de USB do Android e reconecte o cabo:

```bash
sudo apt install -y android-sdk-platform-tools-common
```

### Opção B: emulador

Com os componentes do passo 5 (incluindo a imagem `system-images;android-35;google_apis;x86_64`), crie o emulador:

```bash
echo no | ~/Android/Sdk/cmdline-tools/latest/bin/avdmanager create avd \
  -n Pixel_API35 -k "system-images;android-35;google_apis;x86_64" -d pixel_7
```

Pelo Android Studio, use o **Device Manager**, como na [Opção B do guia do Windows](windows.md#opção-b-emulador).

Para o vídeo do emulador usar a placa de vídeo (sem isso ele fica lento e pode mostrar *"System UI isn't responding"*), confira se `~/.android/avd/Pixel_API35.avd/config.ini` tem `hw.gpu.enabled=yes` e `hw.gpu.mode=auto`.

Não precisa abrir o emulador: se nenhum celular estiver conectado, o script abre o primeiro emulador da lista sozinho, depois de compilar.

## Passo 8: conferir o ambiente

Feche e abra o terminal, entre na pasta do projeto e confira:

```bash
node -v; yarn -v; java -version 2>&1 | head -1; docker compose version; ls ~/Android/Sdk
```

| Item | Esperado |
|---|---|
| `node -v` | `v22.x` a `v25.x` |
| `yarn -v` | `1.22.x` |
| `java -version` | `"17.` |
| `docker compose version` | `Docker Compose version 2.x` |
| `ls ~/Android/Sdk` | inclui `build-tools`, `ndk`, `platforms` e `platform-tools` |

Os scripts também conferem isso ao começar e param com uma mensagem dizendo o que falta.

## Passo 9: rodar

Com o celular conectado (ou um emulador criado):

```bash
cd ~/dev/vitrine
./scripts/dev.sh
```

O script faz, em ordem:

1. **Sobe a API no Docker.** Na primeira vez, ele monta a imagem, instala as dependências do PHP e popula o banco com dados de teste, o que leva alguns minutos. Termina mostrando os endereços da API.
2. **Prepara o app.** Cria o `.env` apontando para a API neste computador (`http://<seu IP>:8000/api`) e roda o `yarn install`.
3. **Compila o app.** **A primeira compilação leva de 7 a 10 minutos** (o Gradle baixa as dependências dele); as seguintes, menos de 1 minuto.
4. **Sobe o Metro**, instala o app no celular ou no emulador e o abre.

No celular, se aparecer o aviso do Google Play Protect, escolha **Não enviar** / **Instalar mesmo assim**.

Quando o app abrir, entre com um dos usuários de teste (senha `123123123`):

| Usuário | Perfil |
|---|---|
| `company@system.com` | Empresa demo, com produtos |
| `admin@system.com` | Super admin |

O terminal fica mostrando o log do Metro. **`Ctrl+C` encerra o Metro**; a API e o emulador continuam abertos.

### No dia a dia

| Comando | O que faz |
|---|---|
| `./scripts/dev.sh` | Sobe a API e roda o app (o mesmo da primeira vez, só que mais rápido) |
| `./scripts/dev.sh --down` | Para a API (os dados do banco são mantidos) |
| `./scripts/dev.sh --reset` | Sobe tudo recriando o banco do zero (**apaga os dados**) |
| `./scripts/api.sh` | Só a API |
| `./scripts/app.sh` | Só o app (por exemplo, usando a API de outra máquina) |

Os e-mails que a API envia (como o de recuperação de senha) não saem do computador: aparecem em http://localhost:8025.

## Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| *"Sem acesso ao Docker"* ou *"permission denied"* no `docker.sock` | Faltou o grupo `docker` ou sair e entrar na sessão ([passo 6](#passo-6-docker)). |
| *"Node 18 não suportado"* | O Node veio do `apt`. Instale pelo `nvm` ([passo 3](#passo-3-nodejs-e-yarn)) e abra um terminal novo. |
| *"Yarn não encontrado"* | Rode `corepack enable` e abra um terminal novo. |
| *"Android SDK não encontrado em ..."* | O SDK não está em `~/Android/Sdk`. Mova-o para lá ou defina `ANDROID_HOME` ([passo 5](#passo-5-android-sdk)). |
| O primeiro build falha com `Java heap space` | Seu clone está desatualizado: o `main` já corrige isso. Rode `git pull`. |
| `adb devices` mostra `no permissions` | Instale as regras de USB ([passo 7](#opção-a-celular-via-usb-recomendado)) e reconecte o cabo. |
| `adb devices` não mostra o celular | Confira a depuração USB e o aviso "Permitir depuração USB". Teste outro cabo: alguns só carregam. |
| *"O emulador fechou ao iniciar"* com erro de `/dev/kvm` | Seu usuário não tem acesso à aceleração. Rode `sudo usermod -aG kvm $USER`, saia da sessão e entre de novo. |
| Instalação parada em "Instalando no dispositivo" | Há um aviso do Play Protect ou de instalação via USB esperando na tela do celular. |
| Tela vermelha *"Unable to load script"* | O Metro não está rodando. Rode `./scripts/app.sh` de novo. |
| *"Fast Refresh disconnected"* | O app perdeu a conexão com o Metro. Recarregue: R duas vezes no emulador, ou sacuda o celular → **Reload**. |
| O emulador cai ou trava junto com a primeira compilação | Falta memória. Feche o navegador e outros programas pesados; com 16 GB de RAM fica no limite. |

### O login não funciona

O app fala com a API pelo Wi-Fi, no endereço `API_URL_DEV` do arquivo `gestao-app-main/gestao-app-main/.env`. Confira, nesta ordem:

1. **A API está no ar?** `docker ps` deve listar os containers `gestao-api-main`. Se não, rode `./scripts/api.sh`.
2. **O celular alcança a API?** Abra `http://<IP do computador>:8000/api` no navegador do celular: qualquer resposta (até um erro 404) indica que a rede funciona. Se a página não carregar, confira se o celular está no mesmo Wi-Fi. Se o firewall do Ubuntu estiver ligado (`sudo ufw status`), libere a porta com `sudo ufw allow 8000/tcp`.
3. **O IP do computador mudou?** Isso acontece ao trocar de rede Wi-Fi. O `app.sh` avisa quando o `.env` não bate com o IP atual. Corrija a linha `API_URL_DEV`, ou apague o `.env` para o script criá-lo de novo.
4. **O Metro está com o endereço antigo em cache?** O Metro grava o conteúdo do `.env` no JavaScript e guarda isso em cache, então mudar o `.env` não basta. Encerre o Metro (`Ctrl+C`), apague o cache e rode o app de novo:

   ```bash
   rm -rf "${TMPDIR:-/tmp}/metro-cache"
   ./scripts/app.sh
   ```

## macOS

Os scripts `.sh` foram escritos para funcionar também no macOS, mas **ainda não foram testados nele**. Os pré-requisitos são os mesmos: Node pelo `nvm`, JDK 17 (`brew install openjdk@17`), Android SDK (Android Studio) e Docker Desktop. Se você usa Mac e testar, conte o resultado para o time.
