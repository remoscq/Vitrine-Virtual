# Instala as dependências, compila e roda o app Android no celular (USB) ou no emulador.
# Versão Windows do app.sh.
#
#   .\scripts\app.ps1
#
# Usa o celular conectado; se não houver, o emulador aberto; se não houver, abre o primeiro
# emulador (AVD) disponível, só depois de compilar, para não disputar memória com o build.
# A API precisa estar no ar: .\scripts\api.ps1 (ou use .\scripts\dev.ps1 para subir tudo).
#
# Escrito para o Windows PowerShell 5.1. Erros de comandos externos são checados pelo código de
# saída (com ErrorActionPreference=Stop, o 5.1 aborta em qualquer texto no stderr, mesmo avisos).
$ErrorActionPreference = 'Continue'
$ProgressPreference = 'SilentlyContinue'   # a barra de progresso deixa o Invoke-WebRequest do 5.1 muito lento

function Info([string]$m) { Write-Host '==> ' -ForegroundColor Blue -NoNewline; Write-Host $m }
function Warn([string]$m) { Write-Host 'Atenção: ' -ForegroundColor Yellow -NoNewline; Write-Host $m }
function Fail([string]$m) { Write-Host 'Erro: ' -ForegroundColor Red -NoNewline; Write-Host $m; exit 1 }

$AppDir = (Resolve-Path (Join-Path $PSScriptRoot '..\gestao-app-main\gestao-app-main')).Path
Set-Location $AppDir

$AppId = 'com.appuneb'
$Apk = Join-Path $AppDir 'android\app\build\outputs\apk\debug\app-debug.apk'
$ApiPort = if ($env:APP_PORT) { $env:APP_PORT } else { '8000' }   # mesma variável do docker-compose da API
$Utf8NoBom = New-Object System.Text.UTF8Encoding $false

# --- Pré-requisitos -----------------------------------------------------------

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { Fail 'Node.js não encontrado. Instale o Node 22 ou 24 (winget install OpenJS.NodeJS.LTS).' }
$nodeMajor = [int](node -p "process.versions.node.split('.')[0]")
if ($nodeMajor -lt 22 -or $nodeMajor -ge 26) { Fail "Node $nodeMajor não suportado; use Node 22 a 25." }
if (-not (Get-Command yarn -ErrorAction SilentlyContinue)) {
  Fail 'Yarn não encontrado. Abra um PowerShell como administrador e rode: corepack enable'
}

if (-not (Get-Command java -ErrorAction SilentlyContinue)) { Fail 'Java não encontrado. Instale o JDK 17 (winget install Microsoft.OpenJDK.17).' }
$javaVersion = cmd /c 'java -version 2>&1' | Select-Object -First 1
$javaMajor = if ("$javaVersion" -match 'version "(\d+)') { [int]$Matches[1] } else { 0 }
if ($javaMajor -lt 17) { Fail "Java $javaMajor encontrado; o build precisa do JDK 17 ou mais novo." }

$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } elseif ($env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT } else { Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
$adb = Join-Path $sdk 'platform-tools\adb.exe'
$emulator = Join-Path $sdk 'emulator\emulator.exe'
if (-not (Test-Path $adb)) { Fail "Android SDK não encontrado em $sdk. Instale pelo Android Studio ou defina ANDROID_HOME." }
$env:ANDROID_HOME = $sdk

# --- .env do app --------------------------------------------------------------

$rota = Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Sort-Object RouteMetric | Select-Object -First 1
$ip = if ($rota) { (Get-NetIPAddress -InterfaceIndex $rota.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Select-Object -First 1).IPAddress }

$envFile = Join-Path $AppDir '.env'
if (-not (Test-Path $envFile)) {
  if (-not $ip) { Fail 'Não consegui descobrir o IP desta máquina. Crie o .env a partir do .env.example.' }
  Info "Criando .env com a API em http://${ip}:$ApiPort/api"
  $texto = [IO.File]::ReadAllText((Join-Path $AppDir '.env.example')) -replace '(?m)^API_URL_DEV=.*?(\r?)$', "API_URL_DEV=http://${ip}:$ApiPort/api`$1"
  [IO.File]::WriteAllText($envFile, $texto, $Utf8NoBom)
}
$apiUrl = ((Get-Content $envFile) -match '^API_URL_DEV=' | Select-Object -First 1) -replace '^API_URL_DEV=', ''
if ($apiUrl -match 'SEU-') { Fail "API_URL_DEV no .env ainda é o valor de exemplo ($apiUrl). Ajuste ou apague o .env para recriá-lo." }
if ($ip -and $apiUrl -match '^[a-z]+://([0-9.]+)[:/]' -and $Matches[1] -ne $ip) {
  Warn "O app vai usar a API em $apiUrl, mas o IP desta máquina é $ip. Se a API é local, ajuste o .env."
}

# --- Dependências -------------------------------------------------------------

Info 'Instalando dependências'
yarn install --frozen-lockfile
if ($LASTEXITCODE -ne 0) { Fail 'yarn install falhou. Veja o erro acima.' }

# --- Escolha do dispositivo (sem abrir nada ainda) ----------------------------

function Get-Online { & $adb devices | Select-Object -Skip 1 | Where-Object { $_ -match "`tdevice$" } | ForEach-Object { ($_ -split "`t")[0] } }
function Get-Prop([string]$s, [string]$p) { "$(& $adb -s $s shell getprop $p)".Trim() }

& $adb start-server *> $null
$online = @(Get-Online)
$serial = $online | Where-Object { $_ -notlike 'emulator-*' } | Select-Object -First 1   # celular tem prioridade
if (-not $serial) { $serial = $online | Select-Object -First 1 }                         # senão, emulador já aberto
$avd = $null
if ($serial) {
  $abi = Get-Prop $serial 'ro.product.cpu.abi'
  Info "Dispositivo: $(Get-Prop $serial 'ro.product.model') ($abi)"
} else {
  if ((& $adb devices) -match 'unauthorized') { Fail "Celular conectado mas não autorizado. Desbloqueie a tela e aceite 'Permitir depuração USB'." }
  if (Test-Path $emulator) { $avd = & $emulator -list-avds 2>$null | Where-Object { $_ -match '^\S+$' } | Select-Object -First 1 }
  if (-not $avd) { Fail 'Nenhum celular (com depuração USB ativa) nem emulador encontrado. Conecte um celular ou crie um emulador no Device Manager do Android Studio.' }
  $avdHome = if ($env:ANDROID_AVD_HOME) { $env:ANDROID_AVD_HOME } else { Join-Path $env:USERPROFILE '.android\avd' }
  $abi = (Get-Content (Join-Path $avdHome "$avd.avd\config.ini") -ErrorAction SilentlyContinue) -match '^abi.type=' | Select-Object -First 1
  $abi = if ($abi) { $abi -replace '^abi.type=', '' } else { 'x86_64' }
  Info "Nenhum celular conectado; vai usar o emulador $avd ($abi), que abre depois da compilação"
}

# --- Build --------------------------------------------------------------------

Info "Compilando para $abi (a primeira build leva de 7 a 10 minutos)"
Push-Location android
.\gradlew.bat app:assembleDebug "-PreactNativeArchitectures=$abi"
$buildOk = ($LASTEXITCODE -eq 0)
Pop-Location
if (-not $buildOk) { Fail 'A compilação falhou. Veja o erro acima. Se for "Filename longer than 260 characters", troque o ninja do SDK pelo 1.12+ (veja o README do app).' }

# Metro e emulador rodam em consoles próprios (ocultos): no Windows o Ctrl+C vai para todos os
# processos do console atual, e o emulador deve continuar aberto. O finally encerra o Metro
# (com os processos filhos, que o Windows não encerra sozinho) em caso de erro ou Ctrl+C.
$metro = $null
$warm = $null
try {
  # --- Metro ------------------------------------------------------------------

  # RawContent, não Content: o /status vem sem Content-Type e aí o 5.1 devolve o Content como Byte[]
  function Test-Metro { try { (Invoke-WebRequest 'http://localhost:8081/status' -UseBasicParsing -TimeoutSec 3).RawContent -match 'packager-status:running' } catch { $false } }

  $metroLog = Join-Path $env:TEMP 'vitrine-metro.log'
  if (Test-Metro) {
    Info 'Metro já está rodando na porta 8081'
  } else {
    Info "Subindo o Metro (log em $metroLog)"
    $metro = Start-Process -FilePath $node.Source -ArgumentList 'node_modules\react-native\cli.js', 'start' `
      -WorkingDirectory $AppDir -RedirectStandardOutput $metroLog -RedirectStandardError "$metroLog.err" -WindowStyle Hidden -PassThru
    for ($i = 0; $i -lt 60 -and -not (Test-Metro); $i++) { Start-Sleep -Seconds 2 }
    if (-not (Test-Metro)) { Fail "O Metro não subiu. Veja $metroLog e $metroLog.err" }
  }

  # Monta o bundle enquanto o emulador inicia: na primeira vez leva ~40 s, e se o app abrir antes
  # disso a conexão do Fast Refresh esgota o tempo e cai ("Fast Refresh disconnected").
  Info 'Montando o bundle JavaScript em segundo plano'
  $warm = Start-Job {
    $ProgressPreference = 'SilentlyContinue'
    try { Invoke-WebRequest 'http://localhost:8081/index.bundle?platform=android&dev=true&minify=false' -UseBasicParsing -TimeoutSec 600 | Out-Null; $true }
    catch { $false }
  }

  # --- Emulador ---------------------------------------------------------------

  if ($avd) {
    # Gradle e Kotlin ficam com vários GB em memória depois do build; o emulador precisa deles.
    Info 'Liberando a memória do Gradle antes de abrir o emulador'
    Push-Location android; .\gradlew.bat --stop *> $null; Pop-Location

    $emuLog = Join-Path $env:TEMP 'vitrine-emulator.log'
    Info "Abrindo o emulador $avd (log em $emuLog)"
    $emuProc = Start-Process -FilePath $emulator -ArgumentList '-avd', $avd, '-no-snapshot-load' `
      -RedirectStandardOutput $emuLog -RedirectStandardError "$emuLog.err" -WindowStyle Hidden -PassThru
    $serial = $null
    for ($i = 0; $i -lt 100; $i++) {
      $vivo = (-not $emuProc.HasExited) -or (Get-Process -Name 'qemu-system-*' -ErrorAction SilentlyContinue)
      if (-not $vivo) { Get-Content $emuLog, "$emuLog.err" -Tail 15 -ErrorAction SilentlyContinue; Fail "O emulador fechou ao iniciar. Veja $emuLog" }
      $serial = Get-Online | Where-Object { $_ -like 'emulator-*' } | Select-Object -First 1
      if ($serial -and (Get-Prop $serial 'sys.boot_completed') -eq '1') { break }
      Start-Sleep -Seconds 3
    }
    if (-not $serial -or (Get-Prop $serial 'sys.boot_completed') -ne '1') { Fail "O emulador não terminou de iniciar em 5 minutos. Veja $emuLog" }
  }

  if (-not (Receive-Job $warm -Wait -AutoRemoveJob)) { Warn 'Não consegui montar o bundle antes; o app vai montá-lo ao abrir.' }
  $warm = $null

  # --- Instalação -------------------------------------------------------------

  Info 'Instalando no dispositivo. Se aparecer o aviso do Google Play Protect, escolha "Não enviar".'
  & $adb -s $serial install -r $Apk
  if ($LASTEXITCODE -ne 0) { Fail 'A instalação falhou. Confira a tela do dispositivo (Play Protect ou confirmação de instalação via USB) e rode o script de novo.' }
  & $adb -s $serial reverse tcp:8081 tcp:8081 | Out-Null
  & $adb -s $serial shell am start -n "$AppId/.MainActivity" | Out-Null

  if ($metro) {
    Info 'App aberto. Metro rodando; Ctrl+C encerra (a API e o emulador continuam).'
    $leitor = New-Object IO.StreamReader([IO.File]::Open($metroLog, 'Open', 'Read', 'ReadWrite'))
    while (-not $metro.HasExited) {
      $linha = $leitor.ReadLine()
      if ($null -ne $linha) { Write-Host $linha } else { Start-Sleep -Milliseconds 300 }
    }
    $leitor.Close()
  } else {
    Info 'App aberto, usando o Metro que já estava rodando.'
  }
} finally {
  if ($warm) { Remove-Job $warm -Force -ErrorAction SilentlyContinue }
  if ($metro -and -not $metro.HasExited) { taskkill /PID $metro.Id /T /F *> $null }
}
