# Sobe a API local (Docker) e popula o banco na primeira execução. Versão Windows do api.sh.
#
#   .\scripts\api.ps1           sobe a API; roda os seeds só se o banco estiver vazio
#   .\scripts\api.ps1 -Reset    sobe a API e RECRIA o banco do zero (apaga os dados)
#   .\scripts\api.ps1 -Down     para os containers (os dados do banco são mantidos)
#
# Escrito para o Windows PowerShell 5.1 (o que vem no Windows). Erros de comandos externos são
# checados pelo código de saída: com ErrorActionPreference=Stop, o 5.1 aborta em qualquer texto
# que docker/mysql escrevam no stderr, mesmo avisos.
param([switch]$Reset, [switch]$Down)
$ErrorActionPreference = 'Continue'
$ProgressPreference = 'SilentlyContinue'

function Info([string]$m) { Write-Host '==> ' -ForegroundColor Blue -NoNewline; Write-Host $m }
function Fail([string]$m) { Write-Host 'Erro: ' -ForegroundColor Red -NoNewline; Write-Host $m; exit 1 }

$ApiDir = (Resolve-Path (Join-Path $PSScriptRoot '..\gestao-api-main\gestao-api-main')).Path
Set-Location $ApiDir

if ($Down) { docker compose down; exit $LASTEXITCODE }

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { Fail 'Docker não encontrado. Instale o Docker Desktop.' }
docker info *> $null
if ($LASTEXITCODE -ne 0) { Fail 'O Docker não está respondendo. Abra o Docker Desktop e espere ele terminar de iniciar.' }

# --- .env ---------------------------------------------------------------------

$Utf8NoBom = New-Object System.Text.UTF8Encoding $false   # .env com BOM quebra a 1a variável no Laravel
if (-not (Test-Path .env)) {
  Info 'Criando .env a partir do .env.example'
  Copy-Item .env.example .env
}
# Valores que precisam bater com o docker-compose.yml
$envText = [IO.File]::ReadAllText((Join-Path $ApiDir '.env'))
$fixos = [ordered]@{
  DB_HOST = 'db'; DB_PORT = '3306'; DB_DATABASE = 'vitrine'; DB_USERNAME = 'root'; DB_PASSWORD = 'root'
  QUEUE_CONNECTION = 'sync'; MAIL_HOST = 'mailpit'; MAIL_PORT = '1025'
}
foreach ($k in $fixos.Keys) { $envText = $envText -replace "(?m)^$k=.*?(\r?)$", "$k=$($fixos[$k])`$1" }
[IO.File]::WriteAllText((Join-Path $ApiDir '.env'), $envText, $Utf8NoBom)

# --- Containers ---------------------------------------------------------------

Info 'Subindo containers (na primeira vez o build e o composer install levam alguns minutos)'
docker compose up -d --build
if ($LASTEXITCODE -ne 0) { Fail 'docker compose up falhou. Veja o erro acima.' }

$Port = if ($env:APP_PORT) { $env:APP_PORT } else { '8000' }
function Test-Api {
  try { Invoke-WebRequest "http://localhost:$Port/" -UseBasicParsing -TimeoutSec 5 | Out-Null; return $true }
  catch { return [bool]$_.Exception.Response }   # qualquer resposta HTTP (até 404/500) = servidor no ar
}

Info 'Aguardando a API ficar pronta'
$pronta = $false
for ($i = 0; $i -lt 120; $i++) {
  if (Test-Api) { $pronta = $true; break }
  $estado = docker compose ps -a --format '{{.State}}' app 2>$null
  if ($estado -eq 'exited') { docker compose logs --tail 30 app; Fail 'O container da API parou. Veja o log acima.' }
  Start-Sleep -Seconds 5
}
if (-not $pronta) { Fail 'A API não respondeu em 10 minutos. Veja: docker compose logs app' }

# Argumentos como array: passados soltos, '--class=X' poderia ser lido como parâmetro do PowerShell
function Artisan([string[]]$a) {
  docker compose exec -T app php artisan $a
  if ($LASTEXITCODE -ne 0) { Fail "php artisan $($a -join ' ') falhou." }
}

if (-not ((Get-Content .env) -match '^APP_KEY=.+')) {
  Info 'Gerando APP_KEY'
  Artisan 'key:generate', '--force'
}

$usuarios = docker compose exec -T db mysql -uroot -proot -N -e 'SELECT COUNT(*) FROM vitrine.users' 2>$null
$populado = ($LASTEXITCODE -eq 0) -and ([int]("$usuarios".Trim()) -gt 0)
if ($populado -and -not $Reset) {
  Info 'Banco já populado; seeds não executados (use -Reset para recriar)'
} else {
  Info 'Recriando o banco e rodando os seeds'
  Artisan 'app:refresh'
  Artisan 'db:seed', '--class=UserSeeder', '--force'
  Artisan 'db:seed', '--class=CategoriesSeeder', '--force'
  Artisan 'db:seed', '--class=SettingsSeeder', '--force'
}

# --- Resumo -------------------------------------------------------------------

$rota = Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Sort-Object RouteMetric | Select-Object -First 1
$ip = if ($rota) { (Get-NetIPAddress -InterfaceIndex $rota.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Select-Object -First 1).IPAddress }
if (-not $ip) { $ip = 'SEU-IP' }
$mailPort = ((docker compose port mailpit 8025 2>$null) -split ':')[-1]

Write-Host ''
Write-Host 'API pronta:'
Write-Host "  Neste computador:     http://localhost:$Port/api"
Write-Host "  Celular / emulador:   http://${ip}:$Port/api"
Write-Host "  E-mails enviados:     http://localhost:$mailPort"
Write-Host ''
Write-Host 'Usuários de teste (senha 123123123):'
Write-Host '  company@system.com    empresa demo, com produtos'
Write-Host '  admin@system.com      super admin'
Write-Host ''
Write-Host 'Parar: .\scripts\api.ps1 -Down'
