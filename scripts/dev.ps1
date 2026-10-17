# Sobe a API (populando o banco na primeira vez) e roda o app, tudo de uma vez. Versão Windows do dev.sh.
#
#   .\scripts\dev.ps1          sobe a API e roda o app; Ctrl+C encerra o Metro (a API continua no ar)
#   .\scripts\dev.ps1 -Reset   igual, mas recria o banco da API do zero (apaga os dados)
#   .\scripts\dev.ps1 -Down    para a API
#
# Antes de tudo confere o ambiente (verificar.ps1) uma vez, para a API e o app juntos.
param([switch]$Reset, [switch]$Down)

if ($Down) { & (Join-Path $PSScriptRoot 'api.ps1') -Down; exit $LASTEXITCODE }

& (Join-Path $PSScriptRoot 'verificar.ps1') -Resumido
if ($LASTEXITCODE -ne 0) { exit 1 }

& (Join-Path $PSScriptRoot 'api.ps1') -Reset:$Reset -SemVerificar
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

& (Join-Path $PSScriptRoot 'app.ps1') -SemVerificar
exit $LASTEXITCODE
