#!/usr/bin/env bash
# Sobe a API (populando o banco na primeira vez) e roda o app, tudo de uma vez.
#
#   ./scripts/dev.sh           sobe a API e roda o app; Ctrl+C encerra o Metro (a API continua no ar)
#   ./scripts/dev.sh --reset   igual, mas recria o banco da API do zero (apaga os dados)
#   ./scripts/dev.sh --down    para a API
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"

case "${1:-}" in
  --down) exec "$DIR/api.sh" --down ;;
  --reset) "$DIR/api.sh" --reset ;;
  "") "$DIR/api.sh" ;;
  *) printf '\033[1;31mErro:\033[0m opção desconhecida: %s (use --reset ou --down)\n' "$1" >&2; exit 1 ;;
esac

exec "$DIR/app.sh"
