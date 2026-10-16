#!/usr/bin/env bash
# Instala as dependências, sobe o Metro e roda o app Android no celular (USB) ou no emulador.
#
#   ./scripts/app.sh
#
# Se não houver celular conectado, abre o primeiro emulador (AVD) disponível.
# A API precisa estar no ar: ./scripts/api.sh
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/../gestao-app-main/gestao-app-main" && pwd)"
cd "$APP_DIR"

info() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33mAtenção:\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31mErro:\033[0m %s\n' "$*" >&2; exit 1; }

# --- Pré-requisitos -----------------------------------------------------------

command -v node >/dev/null || fail "Node.js não encontrado. Instale o Node 22 (veja .node-version)."
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 22 ] && [ "$NODE_MAJOR" -lt 26 ] || fail "Node $NODE_MAJOR não suportado; use Node 22 a 25."
command -v yarn >/dev/null || fail "Yarn não encontrado. Rode: corepack enable"

command -v java >/dev/null || fail "Java não encontrado. Instale o JDK 17 e defina JAVA_HOME."
JAVA_MAJOR="$(java -version 2>&1 | sed -nE 's/.*version "([0-9]+).*/\1/p' | head -1)"
[ "${JAVA_MAJOR:-0}" -ge 17 ] || fail "Java ${JAVA_MAJOR:-?} encontrado; o build precisa do JDK 17 ou mais novo."

export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
[ -x "$ANDROID_HOME/platform-tools/adb" ] || fail "Android SDK não encontrado em $ANDROID_HOME. Instale pelo Android Studio ou defina ANDROID_HOME."
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

# --- .env do app -------------------------------------------------------------

host_ip() { hostname -I 2>/dev/null | awk '{print $1}' || true; }
IP="$(host_ip)"
[ -n "$IP" ] || IP="$(ipconfig getifaddr en0 2>/dev/null || true)"   # macOS

if [ ! -f .env ]; then
  [ -n "$IP" ] || fail "Não consegui descobrir o IP desta máquina. Crie o .env a partir do .env.example."
  info "Criando .env com a API em http://$IP:8000/api"
  sed "s#^API_URL_DEV=.*#API_URL_DEV=http://$IP:8000/api#" .env.example > .env
fi
API_URL="$(sed -n 's/^API_URL_DEV=//p' .env)"
case "$API_URL" in
  *SEU-*) fail "API_URL_DEV no .env ainda é o valor de exemplo ($API_URL). Ajuste ou apague o .env para recriá-lo." ;;
esac
API_HOST="$(printf '%s' "$API_URL" | sed -E 's#^[a-z]+://([^:/]+).*#\1#')"
if [ -n "$IP" ] && [[ "$API_HOST" =~ ^[0-9.]+$ ]] && [ "$API_HOST" != "$IP" ]; then
  warn "O app vai usar a API em $API_URL, mas o IP desta máquina é $IP. Se a API é local, ajuste o .env."
fi

# --- Dependências ------------------------------------------------------------

info "Instalando dependências"
yarn install --frozen-lockfile

# --- Dispositivo -------------------------------------------------------------

adb start-server >/dev/null 2>&1
connected() { adb devices | awk 'NR>1 && $2=="device"' | grep -q .; }

if ! connected; then
  if adb devices | grep -q unauthorized; then
    fail "Celular conectado mas não autorizado. Desbloqueie a tela e aceite 'Permitir depuração USB'."
  fi
  AVD="$(emulator -list-avds 2>/dev/null | head -1 || true)"
  [ -n "$AVD" ] || fail "Nenhum celular (com depuração USB ativa) nem emulador encontrado. Conecte um celular ou crie um AVD no Android Studio."
  info "Nenhum celular conectado; abrindo o emulador $AVD"
  nohup emulator -avd "$AVD" -no-snapshot-load >/dev/null 2>&1 &
  adb wait-for-device
  until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; do sleep 3; done
fi
info "Dispositivos: $(adb devices -l | awk 'NR>1 && $2=="device" {for(i=1;i<=NF;i++) if($i ~ /^model:/) printf "%s ", substr($i,7)}')"

# --- Metro + build -----------------------------------------------------------

metro_up() { node -e "require('http').get('http://localhost:8081/status',r=>process.exit(0)).on('error',()=>process.exit(1))"; }

METRO_PID=""
METRO_LOG="${TMPDIR:-/tmp}/vitrine-metro.log"
if metro_up; then
  info "Metro já está rodando na porta 8081"
else
  info "Subindo o Metro (log em $METRO_LOG)"
  # Direto pelo binário (sem yarn no meio) para que o PID guardado seja o do próprio Metro
  ./node_modules/.bin/react-native start > "$METRO_LOG" 2>&1 &
  METRO_PID=$!
  trap '[ -n "$METRO_PID" ] && kill "$METRO_PID" 2>/dev/null' EXIT
  for _ in $(seq 1 60); do metro_up && break; sleep 2; done
  metro_up || fail "O Metro não subiu. Veja $METRO_LOG"
fi

info "Compilando e instalando (a primeira build leva alguns minutos)"
if ! yarn android --no-packager --active-arch-only; then
  cat >&2 <<'EOF'

A build ou a instalação falhou. Se o erro foi "InstallException" ou "ShellCommandUnresponsive",
olhe a tela do celular: na primeira instalação o Google Play Protect pergunta se quer enviar
o app para verificação (escolha "Não enviar") ou o celular pede confirmação para instalar via USB.
Depois rode ./scripts/app.sh de novo.
EOF
  exit 1
fi

if [ -n "$METRO_PID" ]; then
  info "App instalado. Metro rodando; Ctrl+C encerra."
  tail -n +1 -f "$METRO_LOG" &
  TAIL_PID=$!
  trap 'kill "$METRO_PID" "$TAIL_PID" 2>/dev/null' EXIT
  wait "$METRO_PID"
fi
