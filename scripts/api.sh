#!/usr/bin/env bash
# Sobe a API local (Docker) e popula o banco na primeira execução.
#
#   ./scripts/api.sh           sobe a API; roda os seeds só se o banco estiver vazio
#   ./scripts/api.sh --reset   sobe a API e RECRIA o banco do zero (apaga os dados)
#   ./scripts/api.sh --down    para os containers (os dados do banco são mantidos)
set -euo pipefail

API_DIR="$(cd "$(dirname "$0")/../gestao-api-main/gestao-api-main" && pwd)"
cd "$API_DIR"

info() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31mErro:\033[0m %s\n' "$*" >&2; exit 1; }

RESET=0
case "${1:-}" in
  --reset) RESET=1 ;;
  --down) docker compose down; exit 0 ;;
  "") ;;
  *) fail "opção desconhecida: $1 (use --reset ou --down)" ;;
esac

command -v docker >/dev/null || fail "Docker não encontrado. Instale o Docker com o plugin Compose."
docker compose version >/dev/null 2>&1 || fail "Plugin 'docker compose' não encontrado."
docker info >/dev/null 2>&1 || fail "Sem acesso ao Docker. O serviço está rodando e seu usuário está no grupo 'docker'?"

if [ ! -f .env ]; then
  info "Criando .env a partir do .env.example"
  cp .env.example .env
fi
# Valores que precisam bater com o docker-compose.yml
sed -i.bak -E \
  -e 's/^DB_HOST=.*/DB_HOST=db/' \
  -e 's/^DB_PORT=.*/DB_PORT=3306/' \
  -e 's/^DB_DATABASE=.*/DB_DATABASE=vitrine/' \
  -e 's/^DB_USERNAME=.*/DB_USERNAME=root/' \
  -e 's/^DB_PASSWORD=.*/DB_PASSWORD=/' \
  -e 's/^QUEUE_CONNECTION=.*/QUEUE_CONNECTION=sync/' \
  -e 's/^MAIL_HOST=.*/MAIL_HOST=mailpit/' \
  -e 's/^MAIL_PORT=.*/MAIL_PORT=1025/' \
  .env && rm -f .env.bak

# O docker-compose.yml roda a API com o UID/GID do host
export UID
GID="$(id -g)"; export GID

info "Subindo containers (na primeira vez o build e o composer install levam alguns minutos)"
docker compose up -d --build

info "Aguardando a API ficar pronta"
api_up() {
  docker compose exec -T app php -r '@file_get_contents("http://127.0.0.1:8000/"); exit(isset($http_response_header) ? 0 : 1);' >/dev/null 2>&1
}
for _ in $(seq 1 120); do
  api_up && break
  if [ "$(docker compose ps -a --format '{{.State}}' app)" = "exited" ]; then
    docker compose logs --tail 30 app
    fail "O container da API parou. Veja o log acima."
  fi
  sleep 5
done
api_up || fail "A API não respondeu em 10 minutos. Veja: docker compose logs app"

artisan() { docker compose exec -T app php artisan "$@"; }

if ! grep -qE '^APP_KEY=.+' .env; then
  info "Gerando APP_KEY"
  artisan key:generate --force
fi

if [ "$RESET" = 0 ] && artisan tinker --execute='echo Schema::hasTable("users") && DB::table("users")->exists() ? "sim" : "nao";' 2>/dev/null | grep -q sim; then
  info "Banco já populado; seeds não executados (use --reset para recriar)"
else
  info "Recriando o banco e rodando os seeds"
  artisan app:refresh
  artisan db:seed --class=UserSeeder --force
  artisan db:seed --class=CategoriesSeeder --force
  artisan db:seed --class=SettingsSeeder --force
fi

PORT="$(docker compose port app 8000 | sed 's/.*://')"
IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
cat <<EOF

API pronta:
  Neste computador:     http://localhost:${PORT}/api
  Celular / emulador:   http://${IP:-SEU-IP}:${PORT}/api
  E-mails enviados:     http://localhost:$(docker compose port mailpit 8025 | sed 's/.*://')

Usuários de teste (senha 123123123):
  company@system.com    empresa demo, com produtos
  admin@system.com      super admin

Parar: ./scripts/api.sh --down
EOF
