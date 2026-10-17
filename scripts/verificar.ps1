# Confere se esta máquina tem o que é preciso para rodar a API e o app no Windows e, para cada
# item que faltar, diz o que instalar ou ajustar.
#
#   .\scripts\verificar.ps1              confere tudo (API e app)
#   .\scripts\verificar.ps1 -Parte api   só o que a API precisa (Docker)
#   .\scripts\verificar.ps1 -Parte app   só o que o app precisa (Node, JDK, Android SDK, celular ou emulador)
#   .\scripts\verificar.ps1 -Resumido    mostra só o que precisa de atenção (é o modo usado pelos outros scripts)
#
# Sai com código 1 se faltar algo obrigatório ([FALTA]). Avisos ([AVISO]) não impedem de seguir.
# O passo a passo de instalação de cada item está no README.md da raiz.
param([ValidateSet('tudo', 'api', 'app')][string]$Parte = 'tudo', [switch]$Resumido)
$ErrorActionPreference = 'Continue'
$ProgressPreference = 'SilentlyContinue'

$Raiz = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$AppDir = Join-Path $Raiz 'gestao-app-main\gestao-app-main'
$ApiPort = if ($env:APP_PORT) { $env:APP_PORT } else { '8000' }   # mesma variável do docker-compose da API
$Readme = 'README.md (raiz do projeto)'
$querApp = $Parte -ne 'api'
$querApi = $Parte -ne 'app'

$falhas = 0
$avisos = 0
$secao = ''
$secaoImpressa = $false

function Secao([string]$t) { $script:secao = $t; $script:secaoImpressa = $false }
function Mostrar([string]$tag, [string]$cor, [string]$m, [string]$dica) {
  if (-not $script:secaoImpressa) { Write-Host ''; Write-Host $script:secao -ForegroundColor Cyan; $script:secaoImpressa = $true }
  Write-Host "  [$tag] " -ForegroundColor $cor -NoNewline
  Write-Host $m
  if ($dica) { foreach ($l in $dica -split "`n") { Write-Host "          $l" -ForegroundColor Gray } }
}
function Ok([string]$m) { if (-not $Resumido) { Mostrar ' OK  ' 'Green' $m '' } }
function Aviso([string]$m, [string]$dica) { $script:avisos++; Mostrar 'AVISO' 'Yellow' $m $dica }
function Falta([string]$m, [string]$dica) { $script:falhas++; Mostrar 'FALTA' 'Red' $m $dica }

# Versão principal de um executável java ("openjdk version "17.0.20"" -> 17)
function Get-JavaMajor([string]$exe) {
  $v = cmd /c "`"$exe`" -version 2>&1" | Select-Object -First 1
  if ("$v" -match 'version "(\d+)') { [int]$Matches[1] } else { 0 }
}

if (-not $Resumido) {
  Write-Host 'Verificando o ambiente' -NoNewline
  Write-Host " ($Parte)" -ForegroundColor Gray
}

# --- Sistema ------------------------------------------------------------------

Secao 'Sistema'

$build = [Environment]::OSVersion.Version.Build
if ($build -ge 19041) { Ok "Windows (build $build)" }
else { Falta "Windows build $build" 'O Docker Desktop e o WSL2 precisam do Windows 10 versão 2004 (build 19041) ou mais novo. Atualize pelo Windows Update.' }

if ($querApp) {
  $ramGb = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB)
  if ($ramGb -ge 16) { Ok "$ramGb GB de RAM" }
  else { Aviso "$ramGb GB de RAM" 'A primeira build mais o emulador pedem bastante memória. Com menos de 16 GB, prefira um celular via USB.' }

  # O limite de 260 caracteres conta a partir da raiz: C:\dev\vitrine (14) funciona.
  if ($Raiz.Length -le 20) { Ok "Projeto numa pasta curta ($Raiz)" }
  else { Aviso "Projeto numa pasta longa ($Raiz, $($Raiz.Length) caracteres)" "A build nativa gera caminhos enormes e pode falhar com `"Filename longer than 260 characters`".`nClone de novo numa pasta curta: git clone <url> C:\dev\vitrine" }

  $longPaths = (Get-ItemProperty HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem -ErrorAction SilentlyContinue).LongPathsEnabled
  if ($longPaths -eq 1) { Ok 'Caminhos longos ativados no Windows' }
  else { Falta 'Caminhos longos desativados no Windows' "Num PowerShell como administrador:`nNew-ItemProperty -Path HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem -Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force" }

  if (Get-Command git -ErrorAction SilentlyContinue) {
    if ((git config --get core.longpaths) -eq 'true') { Ok 'Git com core.longpaths' }
    else { Aviso 'Git sem core.longpaths' "Num PowerShell como administrador: git config --system core.longpaths true" }
  } else {
    Aviso 'Git não encontrado' 'winget install Git.Git'
  }

  # Clones feitos antes do .gitattributes ficaram com CRLF nos patches, e o yarn install falha ao aplicá-los.
  $crlf = Get-ChildItem (Join-Path $AppDir 'patches') -Filter '*.patch' -ErrorAction SilentlyContinue |
    Where-Object { [IO.File]::ReadAllText($_.FullName).Contains("`r`n") }
  if ($crlf) { Falta 'Patches com quebra de linha do Windows (CRLF)' "Este clone é anterior ao .gitattributes e o yarn install vai falhar.`nApague a pasta e clone o projeto de novo." }
}

# --- Ferramentas do app -------------------------------------------------------

if ($querApp) {
  Secao 'App: Node, Yarn e Java'

  if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeV = (node -v).TrimStart('v')
    $nodeMajor = [int]($nodeV.Split('.')[0])
    if ($nodeMajor -ge 22 -and $nodeMajor -lt 26) { Ok "Node.js $nodeV" }
    else { Falta "Node.js $nodeV (precisa ser 22 a 25)" 'winget install OpenJS.NodeJS.LTS   (ou desinstale a versão atual antes)' }
  } else {
    Falta 'Node.js não encontrado' 'winget install OpenJS.NodeJS.LTS'
  }

  if (Get-Command yarn -ErrorAction SilentlyContinue) { Ok "Yarn $(yarn -v)" }
  else { Falta 'Yarn não encontrado' 'Num PowerShell como administrador: corepack enable' }

  if (Get-Command java -ErrorAction SilentlyContinue) {
    $javaMajor = Get-JavaMajor 'java'
    if ($javaMajor -ge 17) { Ok "Java $javaMajor" }
    else { Falta "Java $javaMajor (precisa ser 17 ou mais novo)" 'winget install Microsoft.OpenJDK.17' }
  } else {
    Falta 'Java (JDK) não encontrado' 'winget install Microsoft.OpenJDK.17'
  }
  # O Gradle usa o JAVA_HOME quando ele existe, mesmo que o java do PATH seja outro.
  if ($env:JAVA_HOME) {
    $javaHomeExe = Join-Path $env:JAVA_HOME 'bin\java.exe'
    if (-not (Test-Path $javaHomeExe)) { Falta "JAVA_HOME aponta para uma pasta sem Java ($env:JAVA_HOME)" 'Corrija ou apague a variável JAVA_HOME em: Configurações > Sistema > Sobre > Configurações avançadas do sistema > Variáveis de Ambiente.' }
    elseif ((Get-JavaMajor $javaHomeExe) -lt 17) { Falta "JAVA_HOME aponta para um Java antigo ($env:JAVA_HOME)" 'Aponte o JAVA_HOME para o JDK 17 (C:\Program Files\Microsoft\jdk-17...) em Variáveis de Ambiente.' }
  }

  # --- Android SDK --------------------------------------------------------------

  Secao 'App: Android SDK'

  $sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } elseif ($env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT } else { Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
  $adb = Join-Path $sdk 'platform-tools\adb.exe'
  $temSdk = Test-Path $adb
  if ($temSdk) { Ok "Android SDK em $sdk" }
  else { Falta "Android SDK não encontrado em $sdk" "winget install Google.AndroidStudio`nDepois abra o Android Studio e conclua o assistente inicial (tipo `"Standard`"), que baixa o SDK." }

  if ($temSdk) {
    # Versões exigidas pela build, lidas do android\build.gradle
    $gradle = Get-Content (Join-Path $AppDir 'android\build.gradle') -ErrorAction SilentlyContinue
    function Versao([string]$nome, [string]$padrao) {
      $l = $gradle -match "^\s*$nome\s*=" | Select-Object -First 1
      if ("$l" -match '=\s*"?([\w.]+)"?') { $Matches[1] } else { $padrao }
    }
    $compileSdk = Versao 'compileSdkVersion' '36'
    $buildTools = Versao 'buildToolsVersion' '35.0.0'
    $ndk = Versao 'ndkVersion' '29.0.14206865'
    $baixa = 'Sem ele, a primeira build baixa sozinha (mais lenta). Para instalar antes: Android Studio > SDK Manager'

    if (Test-Path (Join-Path $sdk 'licenses\android-sdk-license')) { Ok 'Licenças do SDK aceitas' }
    else { Falta 'Licenças do SDK não aceitas' 'Abra o Android Studio > SDK Manager e instale qualquer componente da lista abaixo; isso pede para aceitar as licenças.' }

    if (Test-Path (Join-Path $sdk "platforms\android-$compileSdk")) { Ok "Android SDK Platform $compileSdk" }
    else { Aviso "Android SDK Platform $compileSdk não instalada" "$baixa > SDK Platforms > API $compileSdk" }

    # O AGP usa um Build-Tools igual ou mais novo que o declarado (o AGP 9 sobe para o 36 sozinho)
    $bt = Get-ChildItem (Join-Path $sdk 'build-tools') -Directory -ErrorAction SilentlyContinue |
      Where-Object { $_.Name -match '^\d+(\.\d+)*$' -and [version]$_.Name -ge [version]$buildTools } |
      Sort-Object { [version]$_.Name } -Descending | Select-Object -First 1
    if ($bt) { Ok "Build-Tools $($bt.Name)" }
    else { Aviso "Build-Tools $buildTools ou mais novo não instalado" "$baixa > SDK Tools > Show Package Details > Android SDK Build-Tools" }

    if (Test-Path (Join-Path $sdk "ndk\$ndk")) { Ok "NDK $ndk" }
    else { Aviso "NDK $ndk não instalado (cerca de 2 GB)" "$baixa > SDK Tools > Show Package Details > NDK (Side by side) > $ndk" }

    if (Get-ChildItem (Join-Path $sdk 'cmake') -Directory -ErrorAction SilentlyContinue) { Ok 'CMake' }
    else { Aviso 'CMake não instalado' "$baixa > SDK Tools > CMake" }
  }

  # --- Celular ou emulador ------------------------------------------------------

  Secao 'App: celular ou emulador'

  $celular = $null
  if ($temSdk) {
    & $adb start-server *> $null
    $lista = & $adb devices | Select-Object -Skip 1
    $online = @($lista | Where-Object { $_ -match "`tdevice$" } | ForEach-Object { ($_ -split "`t")[0] })
    $celular = $online | Where-Object { $_ -notlike 'emulator-*' } | Select-Object -First 1
    $emuAberto = $online | Where-Object { $_ -like 'emulator-*' } | Select-Object -First 1

    if ($celular) {
      Ok "Celular conectado: $("$(& $adb -s $celular shell getprop ro.product.model)".Trim())"
    } elseif ($lista -match 'unauthorized') {
      Aviso 'Celular conectado, mas sem autorização' "Desbloqueie a tela do celular e aceite `"Permitir depuração USB`"."
    } elseif ($emuAberto) {
      Ok "Emulador aberto: $emuAberto"
    } else {
      $emulator = Join-Path $sdk 'emulator\emulator.exe'
      $avd = if (Test-Path $emulator) { & $emulator -list-avds 2>$null | Where-Object { $_ -match '^\S+$' } | Select-Object -First 1 }
      if ($avd) { Ok "Nenhum celular conectado; o script vai abrir o emulador $avd" }
      else { Aviso 'Nenhum celular conectado e nenhum emulador criado' "Conecte um celular com a depuração USB ativa, ou crie um emulador no Android Studio > Device Manager.`nOs dois caminhos estão no $Readme." }
    }
  }

  # O emulador só fica usável com a aceleração por hardware; o celular não precisa dela.
  if (-not $celular) {
    $hvp = Get-CimInstance Win32_OptionalFeature -Filter "Name='HypervisorPlatform'" -ErrorAction SilentlyContinue
    if ($hvp.InstallState -eq 1) { Ok 'Plataforma do Hipervisor do Windows (aceleração do emulador)' }
    else { Aviso 'Plataforma do Hipervisor do Windows desativada' "Sem ela o emulador não abre ou fica muito lento. Num PowerShell como administrador:`nEnable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform   (depois reinicie o Windows)" }
  }
}

# --- Docker (API) -------------------------------------------------------------

if ($querApi) {
  Secao 'API: Docker'

  if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Falta 'Docker não encontrado' "winget install Docker.DockerDesktop`nDepois reinicie o Windows e abra o Docker Desktop uma vez para concluir a configuração."
  } else {
    docker info *> $null
    if ($LASTEXITCODE -eq 0) { Ok 'Docker rodando' }
    elseif (Get-Process 'Docker Desktop' -ErrorAction SilentlyContinue) { Falta 'O Docker Desktop está abrindo, mas ainda não responde' "Espere aparecer `"Engine running`" no canto inferior esquerdo do Docker Desktop e rode de novo." }
    else { Falta 'O Docker Desktop não está aberto' "Abra o Docker Desktop pelo menu Iniciar e espere aparecer `"Engine running`"." }

    docker compose version *> $null
    if ($LASTEXITCODE -eq 0) { Ok 'Docker Compose' }
    else { Falta 'Docker Compose não encontrado' 'Atualize o Docker Desktop (ele já traz o Compose).' }
  }

  # A porta da API pode estar com o próprio Docker (API já no ar) ou com outro programa.
  $donos = Get-NetTCPConnection -State Listen -LocalPort $ApiPort -ErrorAction SilentlyContinue |
    ForEach-Object { (Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue).ProcessName } | Sort-Object -Unique
  $estranhos = $donos | Where-Object { $_ -notmatch '^(com\.docker\.backend|wslrelay|vpnkit|Docker Desktop)$' }
  if ($estranhos) { Falta "A porta $ApiPort está ocupada por: $($estranhos -join ', ')" "Feche esse programa, ou use outra porta: `$env:APP_PORT = '8001'" }
  elseif ($donos) { Ok "Porta $ApiPort em uso pelo Docker (a API já está no ar)" }
  else { Ok "Porta $ApiPort livre" }
}

# --- Rede entre o celular e a API -----------------------------------------------

if ($querApp) {
  $rota = Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Sort-Object RouteMetric | Select-Object -First 1
  $ip = if ($rota) { (Get-NetIPAddress -InterfaceIndex $rota.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Select-Object -First 1).IPAddress }

  Secao 'Rede'
  if ($ip) { Ok "IP deste computador: $ip (o app acessa a API em http://${ip}:$ApiPort/api)" }
  else { Aviso 'Não consegui descobrir o IP deste computador' 'Confira se o Wi-Fi ou o cabo de rede está conectado.' }

  # Com o celular e a API no ar, testa de verdade: o celular alcança a API pelo Wi-Fi?
  $apiNoAr = Get-NetTCPConnection -State Listen -LocalPort $ApiPort -ErrorAction SilentlyContinue
  if ($celular -and $ip -and $apiNoAr) {
    $resposta = & $adb -s $celular shell "toybox nc -w 4 $ip $ApiPort </dev/null >/dev/null 2>&1 && echo ok"
    if ("$resposta".Trim() -eq 'ok') { Ok "O celular alcança a API em ${ip}:$ApiPort" }
    else {
      $ipCel = "$(& $adb -s $celular shell "ip -4 addr show wlan0 | grep -o 'inet [0-9.]*'")" -replace 'inet ', ''
      Aviso "O celular não alcança a API em ${ip}:$ApiPort (IP do celular: $(if ($ipCel) { $ipCel.Trim() } else { 'sem Wi-Fi' }))" "Ligue o Wi-Fi do celular na mesma rede deste computador.`nSe já estiver, libere o Docker no Firewall do Windows: Segurança do Windows > Firewall > Permitir um aplicativo > Docker Desktop Backend."
    }
  }
}

# --- Resumo -------------------------------------------------------------------

if (-not $Resumido -or $falhas -gt 0 -or $avisos -gt 0) { Write-Host '' }
if ($falhas -gt 0) {
  Write-Host "Faltam $falhas item(ns) obrigatório(s)." -ForegroundColor Red
  Write-Host 'Resolva os itens [FALTA] acima, feche e abra o PowerShell (para atualizar o PATH) e rode de novo:'
  Write-Host '  .\scripts\verificar.ps1'
  Write-Host "O passo a passo de cada instalação está no $Readme."
  exit 1
}
if ($Resumido) {
  if ($avisos -eq 0) { Write-Host '==> ' -ForegroundColor Blue -NoNewline; Write-Host 'Ambiente OK' }
} elseif ($avisos -gt 0) {
  Write-Host "Pronto para rodar, com $avisos aviso(s). Próximo passo: .\scripts\dev.ps1" -ForegroundColor Yellow
} else {
  Write-Host 'Tudo certo. Próximo passo: .\scripts\dev.ps1' -ForegroundColor Green
}
exit 0
