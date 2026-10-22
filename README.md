# Vitrine Virtual

Vitrine de produtos e serviços de comerciantes locais.

| Pasta | O que é |
|---|---|
| [`gestao-app-main/gestao-app-main`](gestao-app-main/gestao-app-main/README.md) | App Android (React Native) |
| [`gestao-api-main/gestao-api-main`](gestao-api-main/gestao-api-main/README.md) | API REST (Laravel), roda localmente em Docker |

Este README é um passo a passo para rodar o projeto **no Windows**, partindo de uma máquina sem nada instalado. No Linux ou no macOS, veja [Linux e macOS](#linux-e-macos).

- [Como as peças se conectam](#como-as-peças-se-conectam)
- [Passo 1: abrir o PowerShell](#passo-1-abrir-o-powershell)
- [Passo 2: baixar o projeto](#passo-2-baixar-o-projeto)
- [Passo 3: liberar os scripts](#passo-3-liberar-os-scripts)
- [Passo 4: verificar o ambiente](#passo-4-verificar-o-ambiente)
- [Passo 5: instalar o que faltar](#passo-5-instalar-o-que-faltar)
- [Passo 6: rodar](#passo-6-rodar)
- [Problemas comuns](#problemas-comuns)

## Como as peças se conectam

![Diagrama: o computador roda o Metro, o Gradle e a API no Docker; o celular recebe o app e o JavaScript pelo cabo USB e acessa a API pelo Wi-Fi](docs/img/como-funciona.svg)

- A **API** (Laravel, banco MySQL e um servidor de e-mail de teste) roda em containers do **Docker Desktop**.
- O **app** é compilado pelo **Gradle** (com o JDK e o Android SDK) e instalado no celular pelo **adb**, via cabo USB.
- O **Metro** (Node.js) entrega o código JavaScript do app. Ele também vai pelo cabo.
- Já o app acessa a API **pelo Wi-Fi**, no IP do computador. Por isso o celular e o computador precisam estar na mesma rede.

Em vez de um celular, dá para usar um **emulador** do Android Studio. Nesse caso tudo roda no computador, mas é preciso bem mais memória.

Os scripts da pasta `scripts\` fazem quase tudo sozinhos. Este guia serve para deixar a máquina pronta para eles.

> **Tempo:** na primeira vez, conte com 1 a 2 horas, a maior parte em downloads (Android Studio, SDK e Docker somam mais de 10 GB). Depois de tudo pronto, rodar o projeto leva um comando.

## Passo 1: abrir o PowerShell

Todos os comandos deste guia são digitados no **PowerShell**, que já vem no Windows.

- **PowerShell comum:** abra o menu Iniciar, digite `PowerShell` e tecle Enter.
- **PowerShell como administrador:** abra o menu Iniciar, digite `PowerShell`, clique com o botão direito em **Windows PowerShell** e escolha **Executar como administrador**. Confirme com **Sim**. O título da janela começa com "Administrador:".

Quando um comando disser "como administrador", use a segunda forma. Os demais vão no PowerShell comum.

> **Depois de instalar qualquer programa, feche o PowerShell e abra de novo.** Uma janela aberta antes da instalação não enxerga o programa novo e responde "o termo ... não é reconhecido".

Para instalar programas, o guia usa o `winget`, que vem no Windows 11 e nas versões recentes do Windows 10. Se o PowerShell disser que `winget` não é reconhecido, instale o **Instalador de Aplicativo** pela Microsoft Store.

## Passo 2: baixar o projeto

1. Instale o Git:

   ```powershell
   winget install Git.Git
   ```

2. Feche e abra o PowerShell.

3. Baixe o projeto numa **pasta curta**, como `C:\dev\vitrine`:

   ```powershell
   git clone https://github.com/viniciusdevnas/Vitrine-Virtual.git C:\dev\vitrine
   cd C:\dev\vitrine
   ```

   A pasta curta importa: a compilação do app gera caminhos de arquivo enormes e o Windows tem um limite de 260 caracteres. Em pastas como `C:\Users\seu.nome\Documents\Projetos\...` a build falha com `Filename longer than 260 characters`.

Daqui em diante, todos os comandos são rodados **de dentro de `C:\dev\vitrine`**. Ao abrir um PowerShell novo, entre na pasta com `cd C:\dev\vitrine`.

## Passo 3: liberar os scripts

Por padrão, o Windows não deixa rodar nenhum script `.ps1`. Se você tentar, verá um erro como *"a execução de scripts foi desabilitada neste sistema"*. Libere os scripts locais para o seu usuário (PowerShell comum):

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Se ele perguntar se deseja alterar a política, responda `S` e tecle Enter. Isso só precisa ser feito uma vez.

## Passo 4: verificar o ambiente

O script `verificar.ps1` confere tudo de que o projeto precisa e, para cada item que faltar, mostra o comando ou o caminho para resolver:

```powershell
.\scripts\verificar.ps1
```

![Exemplo da saída do verificar.ps1 numa máquina com itens faltando](docs/img/verificar.svg)

Cada linha tem uma marcação:

| Marcação | Significado |
|---|---|
| `[ OK  ]` | Tudo certo. |
| `[AVISO]` | Funciona, mas pode dar problema ou ficar lento. Vale resolver, mas não impede de rodar. |
| `[FALTA]` | Obrigatório. Os scripts do projeto não rodam até resolver. |

Embaixo de cada `[FALTA]` e `[AVISO]` aparece o que fazer. Para a maioria dos itens, basta isso. A tabela abaixo indica a seção do [passo 5](#passo-5-instalar-o-que-faltar) com o passo a passo completo:

| O verificador diz | Siga |
|---|---|
| Caminhos longos, Git sem `core.longpaths`, Plataforma do Hipervisor | [5.1 Ajustes do Windows](#51-ajustes-do-windows) |
| Node.js, Yarn | [5.2 Node.js e Yarn](#52-nodejs-e-yarn) |
| Java, `JAVA_HOME` | [5.3 Java (JDK 17)](#53-java-jdk-17) |
| Android SDK, licenças, Platform, Build-Tools, NDK, CMake | [5.4 Android Studio e Android SDK](#54-android-studio-e-android-sdk) |
| Docker, Docker Compose, porta 8000 | [5.5 Docker Desktop](#55-docker-desktop) |
| Nenhum celular ou emulador, celular sem autorização, celular não alcança a API | [5.6 Celular ou emulador](#56-celular-ou-emulador) |

Resolva os itens, **feche e abra o PowerShell** e rode o `verificar.ps1` de novo, até não sobrar nenhum `[FALTA]`.

Também dá para verificar só uma parte: `.\scripts\verificar.ps1 -Parte api` (só o Docker) ou `-Parte app` (só o que o app usa). Não é preciso rodar o verificador toda vez: o `dev.ps1`, o `api.ps1` e o `app.ps1` já o rodam no começo e param se faltar algo.

## Passo 5: instalar o que faltar

Faça só as seções dos itens que o verificador apontou. Numa máquina nova, siga todas, na ordem.

### 5.1 Ajustes do Windows

Num **PowerShell como administrador**:

1. Ative os caminhos longos no Windows e no Git:

   ```powershell
   New-ItemProperty -Path HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem -Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force
   git config --system core.longpaths true
   ```

2. Se for usar o **emulador** (não precisa para celular), ative a aceleração por hardware:

   ```powershell
   Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform
   ```

   Ao final ele pergunta se quer reiniciar. Pode responder `N` e reiniciar só depois do Docker (seção 5.5).

### 5.2 Node.js e Yarn

O Metro e as dependências do app usam o Node.js (versão 22 a 25) e o Yarn 1.

1. Instale o Node.js (PowerShell comum):

   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```

2. Feche o PowerShell e abra um **como administrador**. Ative o Yarn (ele vem com o Node, só precisa ser ligado):

   ```powershell
   corepack enable
   ```

3. Feche e abra o PowerShell e confira: `node -v` deve mostrar `v22` ou `v24`, e `yarn -v` deve mostrar `1.22.x`.

Se já existir um Node mais antigo (como o 18 ou o 20), desinstale-o antes em **Configurações → Aplicativos → Aplicativos instalados**.

### 5.3 Java (JDK 17)

O Gradle, que compila o app, precisa do JDK 17.

```powershell
winget install Microsoft.OpenJDK.17
```

Feche e abra o PowerShell e confira com `java -version`. A primeira linha deve conter `"17.`.

Se o verificador disser que o `JAVA_HOME` aponta para outra pasta, corrija a variável:

1. Menu Iniciar → digite **variáveis de ambiente** → **Editar as variáveis de ambiente do sistema**.
2. Botão **Variáveis de Ambiente...**.
3. Encontre `JAVA_HOME` (em "Variáveis do usuário" ou "Variáveis do sistema") e clique em **Editar...**.
4. Coloque a pasta do JDK 17, como `C:\Program Files\Microsoft\jdk-17.0.20.101-hotspot`. Para ver o nome exato, abra `C:\Program Files\Microsoft\` no Explorador de Arquivos.
5. **OK** em todas as janelas, depois feche e abra o PowerShell.

### 5.4 Android Studio e Android SDK

O Android Studio instala o Android SDK (as ferramentas de compilação do Android) e o emulador. Não é preciso usá-lo para programar.

**Instalação**

1. Instale:

   ```powershell
   winget install Google.AndroidStudio
   ```

2. Abra o **Android Studio** pelo menu Iniciar. Na primeira vez, aparece um assistente:
   1. *Import Android Studio Settings*: escolha **Do not import settings** → **OK**.
   2. *Welcome*: **Next**.
   3. *Install Type*: escolha **Standard** → **Next**.
   4. *Verify Settings*: **Next**. O SDK vai para `C:\Users\<você>\AppData\Local\Android\Sdk`, que é onde os scripts o procuram.
   5. *License Agreement*: clique em **cada** licença da lista à esquerda e marque **Accept** em todas. Depois, **Finish**.
   6. Espere o download terminar (alguns GB) e clique em **Finish**.

**Componentes do SDK**

O assistente instala o básico. O app precisa de mais alguns componentes, instalados pelo **SDK Manager**:

1. Na tela inicial do Android Studio (*Welcome to Android Studio*), clique em **More Actions → SDK Manager**. Com um projeto aberto, o caminho é **File → Settings → Languages & Frameworks → Android SDK**.
2. Aba **SDK Platforms**: marque **Android API 36** (o nome pode aparecer como "Android 16.0").
3. Aba **SDK Tools**: marque **Show Package Details**, no canto inferior direito, para ver as versões. Depois, marque:

   | Item | Versão |
   |---|---|
   | Android SDK Build-Tools | 36.0.0 (ou a mais nova) |
   | NDK (Side by side) | **29.0.14206865** (exatamente esta) |
   | CMake | 3.22.1 |
   | Android Emulator | (sem versão) |
   | Android SDK Platform-Tools | (sem versão) |

4. Clique em **Apply** → **OK**, aceite as licenças e espere o download. Só o NDK tem cerca de 2 GB.

Se você pular algum desses componentes, a primeira compilação baixa o que faltar, desde que as licenças estejam aceitas. Só fica mais lenta. Por isso o verificador mostra esses itens como `[AVISO]`, e não como `[FALTA]`.

### 5.5 Docker Desktop

A API roda em containers do Docker. Você não precisa instalar PHP nem MySQL.

1. Instale:

   ```powershell
   winget install Docker.DockerDesktop
   ```

   Se o instalador perguntar, deixe marcada a opção **Use WSL 2 instead of Hyper-V (recommended)**.

2. **Reinicie o Windows.** O Docker precisa do WSL2, que só é ativado depois da reinicialização. Esse reinício também vale para os ajustes da seção 5.1.
3. Abra o **Docker Desktop** pelo menu Iniciar:
   1. Aceite os termos de uso (**Accept**).
   2. Se ele pedir, escolha **Use recommended settings** → **Finish**.
   3. A tela de login é opcional: clique em **Skip** (ou "Continue without signing in"). Pule também o questionário.
   4. Espere aparecer **Engine running**, em verde, no canto inferior esquerdo.
4. Se o Docker disser que o WSL precisa de atualização, rode `wsl --update` num PowerShell como administrador e abra o Docker de novo.

O Docker Desktop precisa estar **aberto** (pode ficar minimizado) sempre que for rodar a API.

### 5.6 Celular ou emulador

O app roda num celular Android de verdade ou num emulador. **O celular é o caminho mais leve e rápido:** o emulador ocupa vários GB de RAM ao mesmo tempo que a compilação.

#### Opção A: celular via USB (recomendado)

1. **Ative as Opções do desenvolvedor.** No celular, abra **Configurações → Sobre o telefone** e toque **7 vezes** em **Número de compilação**. Nos Samsung, ele fica em **Sobre o telefone → Informações do software**. O celular avisa "Modo de desenvolvedor ativado".
2. **Ative a depuração USB.** Em **Configurações → Opções do desenvolvedor** (no fim da lista de Configurações), ligue **Depuração USB**.
3. **Instale o driver** (só no Windows):
   - Samsung: baixe e instale o **Samsung Android USB Driver** no site de desenvolvedores da Samsung.
   - Outras marcas: o driver do fabricante, ou o **Google USB Driver** (Android Studio → SDK Manager → SDK Tools).
4. **Conecte o cabo USB.** No celular, aparece *"Permitir depuração USB?"*. Marque **Sempre permitir neste computador** e toque em **Permitir**. Se o aviso não aparecer, puxe a barra de notificações e mude o modo USB para **Transferência de arquivos**.
5. **Use o mesmo Wi-Fi.** O celular precisa estar na mesma rede Wi-Fi do computador, porque é por ela que o app acessa a API.
6. **Desative a verificação de apps via USB.** Em **Opções do desenvolvedor**, desligue **Verificar apps via USB**. Sem isso, a cada instalação o Google Play Protect pergunta se quer verificar o app, e a instalação fica parada até você responder.

Confira com `.\scripts\verificar.ps1 -Parte app`: deve aparecer `Celular conectado: <modelo>`. Com a API no ar, o verificador também testa se o celular alcança a API pelo Wi-Fi.

#### Opção B: emulador

Exige a Plataforma do Hipervisor ativada (seção 5.1) e, de preferência, 16 GB de RAM ou mais.

1. No Android Studio, na tela inicial, clique em **More Actions → Virtual Device Manager**.
2. Clique em **+** (Create Virtual Device).
3. Escolha um aparelho, como o **Pixel 7**, → **Next**.
4. Escolha uma imagem do sistema **API 35 ou 36** com **x86_64**. Clique no ícone de download ao lado dela e espere → **Next**.
5. Em **Show Advanced Settings** (ou *Additional settings*), deixe **Graphics** em **Hardware**.
6. **Finish**.

Não precisa abrir o emulador: se nenhum celular estiver conectado, o script abre o primeiro emulador da lista sozinho, depois de compilar.

## Passo 6: rodar

Com o verificador sem nenhum `[FALTA]`, o Docker Desktop aberto e o celular conectado (ou um emulador criado):

```powershell
cd C:\dev\vitrine
.\scripts\dev.ps1
```

O script faz, em ordem:

1. **Verifica o ambiente.** Se faltar algo, para e diz o quê.
2. **Sobe a API no Docker.** Na primeira vez, ele monta a imagem, instala as dependências do PHP e popula o banco com dados de teste, o que leva alguns minutos. Termina mostrando os endereços da API.
3. **Prepara o app.** Cria o `.env` apontando para a API neste computador (`http://<seu IP>:8000/api`) e roda o `yarn install`.
4. **Compila o app.** **A primeira compilação leva de 7 a 10 minutos**; as seguintes, menos de 1 minuto.
5. **Sobe o Metro**, instala o app no celular ou no emulador e o abre.

Durante a primeira execução, fique de olho em duas coisas:

- **No computador:** o Firewall do Windows pode perguntar se libera o acesso do Docker. Sem essa liberação, o celular não alcança a API. Marque a opção do tipo da sua rede e clique em **Permitir**. O Windows costuma classificar o Wi-Fi como **pública**. Para conferir ou mudar (numa rede de casa, prefira **Privada**): **Configurações → Rede e Internet → Wi-Fi → (sua rede) → Tipo de perfil de rede**.
- **No celular:** se aparecer o aviso do Google Play Protect, escolha **Não enviar** / **Instalar mesmo assim**.

Quando o app abrir, entre com um dos usuários de teste (senha `123123123`):

| Usuário | Perfil |
|---|---|
| `company@system.com` | Empresa demo, com produtos |
| `admin@system.com` | Super admin |

O PowerShell fica mostrando o log do Metro. **`Ctrl+C` encerra o Metro**; a API e o emulador continuam abertos.

### No dia a dia

| Comando | O que faz |
|---|---|
| `.\scripts\dev.ps1` | Sobe a API e roda o app (o mesmo da primeira vez, só que mais rápido) |
| `.\scripts\dev.ps1 -Down` | Para a API (os dados do banco são mantidos) |
| `.\scripts\dev.ps1 -Reset` | Sobe tudo recriando o banco do zero (**apaga os dados**) |
| `.\scripts\api.ps1` | Só a API |
| `.\scripts\app.ps1` | Só o app (por exemplo, usando a API de outra máquina) |
| `.\scripts\verificar.ps1` | Só confere o ambiente |

Os e-mails que a API envia (como o de recuperação de senha) não saem do computador: aparecem em http://localhost:8025.

## Problemas comuns

Em qualquer problema, comece rodando `.\scripts\verificar.ps1`.

| Sintoma | Causa e solução |
|---|---|
| *"a execução de scripts foi desabilitada neste sistema"* | Faltou o [passo 3](#passo-3-liberar-os-scripts). |
| *"O termo 'node' (ou yarn, java, git, winget) não é reconhecido"* | O programa foi instalado com o PowerShell aberto. Feche e abra o PowerShell. Para o `winget`, veja o [passo 1](#passo-1-abrir-o-powershell). |
| O login falha com *Network Error*, ou não faz nada | O app não está alcançando a API. Veja [O login não funciona](#o-login-não-funciona), abaixo. |
| Build falha com `Filename longer than 260 characters` | O projeto está numa pasta longa. Clone de novo em `C:\dev\vitrine` ([passo 2](#passo-2-baixar-o-projeto)). |
| `yarn install` falha ao aplicar os patches | O clone foi feito antes de o repositório ter o `.gitattributes` e os arquivos ficaram com quebras de linha do Windows. Apague a pasta e clone de novo. |
| *"O Docker Desktop não está aberto"* ou *"não responde"* | Abra o Docker Desktop e espere o **Engine running**. |
| Instalação parada em "Instalando no dispositivo", ou `InstallException` | Há um aviso do Play Protect ou de instalação via USB esperando na tela do celular. |
| `adb` não enxerga o celular | Confira a depuração USB, o aviso "Permitir depuração USB" e o driver do fabricante ([5.6](#opção-a-celular-via-usb-recomendado)). Teste outro cabo: alguns só carregam. |
| Tela vermelha *"Unable to load script"* | O Metro não está rodando. Rode `.\scripts\app.ps1` de novo. |
| *"Fast Refresh disconnected"* | O app perdeu a conexão com o Metro. Recarregue: R duas vezes no emulador, ou sacuda o celular → **Reload**. |
| Emulador lento, com *"System UI isn't responding"* | Falta a aceleração por hardware ([5.1](#51-ajustes-do-windows)) ou o vídeo está em software: Device Manager → editar o emulador → Graphics: **Hardware**. |

### O login não funciona

O app fala com a API pelo Wi-Fi, no endereço `API_URL_DEV` do arquivo `gestao-app-main\gestao-app-main\.env` (veja o [diagrama](#como-as-peças-se-conectam)). Confira, nesta ordem:

1. **A API está no ar?** No Docker Desktop, os containers `gestao-api-main` devem estar verdes. Se não estiverem, rode `.\scripts\api.ps1`.
2. **O celular alcança a API?** Com o celular conectado, rode `.\scripts\verificar.ps1`. A seção *Rede* testa a conexão de verdade. Se falhar, confira se o celular está no mesmo Wi-Fi e se o Docker foi liberado no Firewall do Windows (**Segurança do Windows → Firewall e proteção de rede → Permitir um aplicativo pelo firewall → Docker Desktop Backend**).
3. **O IP do computador mudou?** Isso acontece ao trocar de rede Wi-Fi. O `app.ps1` avisa quando o `.env` não bate com o IP atual. Corrija a linha `API_URL_DEV`, ou apague o `.env` para o script criá-lo de novo.
4. **O Metro está com o endereço antigo em cache?** O Metro grava o conteúdo do `.env` no JavaScript e guarda isso em cache, então mudar o `.env` não basta. Encerre o Metro (`Ctrl+C`), apague o cache e rode o app de novo:

   ```powershell
   Remove-Item -Recurse -Force "$env:TEMP\metro-cache"
   .\scripts\app.ps1
   ```

   Prefira isso ao `yarn start --reset-cache`: com um cache grande, no Windows, ele costuma falhar com `EMFILE: too many open files`.

## Linux e macOS

Instale Docker (com o plugin Compose), Node 22 a 25, Yarn 1 (`corepack enable`), JDK 17 e o Android SDK com os componentes da [seção 5.4](#54-android-studio-e-android-sdk). Detalhes no [README do app](gestao-app-main/gestao-app-main/README.md#pré-requisitos). Depois:

```bash
./scripts/dev.sh           # sobe a API (com seed na primeira vez) e roda o app
./scripts/dev.sh --down    # para a API
./scripts/dev.sh --reset   # recria o banco do zero
```

Também dá para subir cada parte separadamente com `./scripts/api.sh` e `./scripts/app.sh`. Os scripts `.sh` não funcionam no Windows, nem pelo Git Bash.
