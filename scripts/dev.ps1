# Sobe a API (populando o banco na primeira vez) e roda o app, tudo de uma vez. Versão Windows do dev.sh.
#
#   .\scripts\dev.ps1          sobe a API e roda o app; Ctrl+C encerra o Metro (a API continua no ar)
#   .\scripts\dev.ps1 -Reset   igual, mas recria o banco da API do zero (apaga os dados)
#   .\scripts\dev.ps1 -Down    para a API
param([switch]$Reset, [switch]$Down)

if ($Down) { & (Join-Path $PSScriptRoot 'api.ps1') -Down; exit $LASTEXITCODE }

& (Join-Path $PSScriptRoot 'api.ps1') -Reset:$Reset
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

& (Join-Path $PSScriptRoot 'app.ps1')
exit $LASTEXITCODE
