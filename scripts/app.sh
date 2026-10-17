#!/usr/bin/env bash
# Instala as dependências, compila e roda o app Android no celular (USB) ou no emulador.
#
#   ./scripts/app.sh
#
# Usa o celular conectado; se não houver, o emulador aberto; se não houver, abre o primeiro
# emulador (AVD) disponível, só depois de compilar, para não disputar memória com o build.
# A API precisa estar no ar: ./scripts/api.sh (ou use ./scripts/dev.sh para subir tudo).
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/../gestao-app-main/gestao-app-main" && pwd)"
cd "$APP_DIR"

APP_ID="com.appuneb"
APK="android/app/build/outputs/apk/debug/app-debug.apk"
API_PORT="${APP_PORT:-8000}"   # mesma variável que o docker-compose da API usa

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
  info "Criando .env com a API em http://$IP:$API_PORT/api"
  sed "s#^API_URL_DEV=.*#API_URL_DEV=http://$IP:$API_PORT/api#" .env.example > .env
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

# --- Escolha do dispositivo (sem abrir nada ainda) ---------------------------

adb start-server >/dev/null 2>&1
online() { adb devices | awk 'NR>1 && $2=="device" {print $1}'; }

SERIAL="$(online | grep -v '^emulator-' | head -1 || true)"   # celular tem prioridade
[ -n "$SERIAL" ] || SERIAL="$(online | head -1 || true)"       # senão, emulador já aberto
AVD=""
if [ -n "$SERIAL" ]; then
  ABI="$(adb -s "$SERIAL" shell getprop ro.product.cpu.abi | tr -d '\r')"
  info "Dispositivo: $(adb -s "$SERIAL" shell getprop ro.product.model | tr -d '\r') ($ABI)"
else
  if adb devices | grep -q unauthorized; then
    fail "Celular conectado mas não autorizado. Desbloqueie a tela e aceite 'Permitir depuração USB'."
  fi
  AVD="$(emulator -list-avds 2>/dev/null | head -1 || true)"
  [ -n "$AVD" ] || fail "Nenhum celular (com depuração USB ativa) nem emulador encontrado. Conecte um celular ou crie um AVD no Android Studio."
  ABI="$(sed -n 's/^abi.type=//p' "$HOME/.android/avd/$AVD.avd/config.ini" 2>/dev/null | head -1)"
  ABI="${ABI:-x86_64}"
  info "Nenhum celular conectado; vai usar o emulador $AVD ($ABI), que abre depois da compilação"
fi

# --- Build -------------------------------------------------------------------

info "Compilando para $ABI (a primeira build leva de 7 a 10 minutos)"
(cd android && ./gradlew app:assembleDebug -PreactNativeArchitectures="$ABI") \
  || fail "A compilação falhou. Veja o erro acima."

# --- Metro -------------------------------------------------------------------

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

# Monta o bundle enquanto o emulador inicia: na primeira vez leva ~40 s, e se o app abrir antes
# disso a conexão do Fast Refresh esgota o tempo e cai ("Fast Refresh disconnected").
info "Montando o bundle JavaScript em segundo plano"
node -e "require('http').get('http://localhost:8081/index.bundle?platform=android&dev=true&minify=false',r=>{r.resume();r.on('end',()=>process.exit(0))}).on('error',()=>process.exit(1))" &
WARM_PID=$!

# --- Emulador ----------------------------------------------------------------

if [ -n "$AVD" ]; then
  # Gradle e Kotlin ficam com vários GB em memória depois do build; o emulador precisa deles.
  info "Liberando a memória do Gradle antes de abrir o emulador"
  (cd android && ./gradlew --stop >/dev/null 2>&1) || true

  EMU_LOG="${TMPDIR:-/tmp}/vitrine-emulator.log"
  info "Abrindo o emulador $AVD (log em $EMU_LOG)"
  nohup emulator -avd "$AVD" -no-snapshot-load > "$EMU_LOG" 2>&1 &
  EMU_PID=$!
  for _ in $(seq 1 100); do
    kill -0 "$EMU_PID" 2>/dev/null || { tail -n 15 "$EMU_LOG" >&2; fail "O emulador fechou ao iniciar. Veja $EMU_LOG"; }
    SERIAL="$(online | grep '^emulator-' | head -1 || true)"
    if [ -n "$SERIAL" ] && [ "$(adb -s "$SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; then
      break
    fi
    sleep 3
  done
  [ -n "$SERIAL" ] && [ "$(adb -s "$SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] \
    || fail "O emulador não terminou de iniciar em 5 minutos. Veja $EMU_LOG"
fi

wait "$WARM_PID" || warn "Não consegui montar o bundle antes; o app vai montá-lo ao abrir."

# --- Instalação --------------------------------------------------------------

info "Instalando no dispositivo. Se aparecer o aviso do Google Play Protect, escolha \"Não enviar\"."
if ! adb -s "$SERIAL" install -r "$APK"; then
  fail "A instalação falhou. Confira a tela do dispositivo (Play Protect ou confirmação de instalação via USB) e rode o script de novo."
fi
adb -s "$SERIAL" reverse tcp:8081 tcp:8081 >/dev/null
adb -s "$SERIAL" shell am start -n "$APP_ID/.MainActivity" >/dev/null

if [ -n "$METRO_PID" ]; then
  info "App aberto. Metro rodando; Ctrl+C encerra (a API e o emulador continuam)."
  tail -n +1 -f "$METRO_LOG" &
  TAIL_PID=$!
  trap 'kill "$METRO_PID" "$TAIL_PID" 2>/dev/null' EXIT
  wait "$METRO_PID"
else
  info "App aberto, usando o Metro que já estava rodando."
fi
