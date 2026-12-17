#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

FRONTEND_MODE="web"
FORCE_INSTALL=false

for arg in "$@"; do
  case "$arg" in
    --mobile)
      FRONTEND_MODE="mobile"
      ;;
    --install)
      FORCE_INSTALL=true
      ;;
  esac
done

BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  echo ""
  echo "Encerrando servidores (Backend & Frontend)..."
  if [[ -n "$FRONTEND_PID" ]] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill "$FRONTEND_PID" 2>/dev/null || true
  fi
  if [[ -n "$BACKEND_PID" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
  wait 2>/dev/null || true
  echo "Servidores encerrados."
}

trap cleanup EXIT INT TERM

# Ensure .env.local files exist
if [[ ! -f "$BACKEND_DIR/.env.local" && -f "$BACKEND_DIR/.env.example" ]]; then
  cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env.local"
  echo "[backend] Criado .env.local a partir de .env.example"
fi

if [[ ! -f "$FRONTEND_DIR/.env.local" && -f "$FRONTEND_DIR/.env.example" ]]; then
  cp "$FRONTEND_DIR/.env.example" "$FRONTEND_DIR/.env.local"
  echo "[frontend] Criado .env.local a partir de .env.example"
fi

# Bootstrap Backend virtualenv & dependencies if missing
if [[ ! -x "$BACKEND_DIR/.venv/bin/uvicorn" || "$FORCE_INSTALL" == true ]]; then
  echo "[backend] Configurando ambiente virtual (.venv) e instalando dependências..."
  if [[ ! -d "$BACKEND_DIR/.venv" ]]; then
    python3 -m venv "$BACKEND_DIR/.venv"
  fi
  "$BACKEND_DIR/.venv/bin/pip" install --upgrade pip
  "$BACKEND_DIR/.venv/bin/pip" install -r "$BACKEND_DIR/requirements.txt"
fi

# Bootstrap Frontend node_modules if missing
if [[ ! -d "$FRONTEND_DIR/node_modules" || "$FORCE_INSTALL" == true ]]; then
  echo "[frontend] Instalando dependências Node (npm install)..."
  (cd "$FRONTEND_DIR" && npm install)
fi

# Start Backend
echo "Iniciando Backend (FastAPI) em http://localhost:8000 ..."
(
  cd "$BACKEND_DIR"
  exec "$BACKEND_DIR/.venv/bin/uvicorn" main:app --reload --host 0.0.0.0 --port 8000
) &
BACKEND_PID=$!

# Start Frontend
echo "Iniciando Frontend (Expo - modo: $FRONTEND_MODE) ..."
(
  cd "$FRONTEND_DIR"
  if [[ "$FRONTEND_MODE" == "mobile" ]]; then
    exec npx expo start
  else
    exec npx expo start --web
  fi
) &
FRONTEND_PID=$!

echo ""
echo "Ambiente em execução:"
echo "  - Backend API:  http://localhost:8000/api/v1/health"
echo "  - Swagger Docs: http://localhost:8000/api/v1/docs"
echo "  - Frontend:     Expo ($FRONTEND_MODE)"
echo "Pressione Ctrl+C para encerrar ambos."
echo ""

wait "$BACKEND_PID" "$FRONTEND_PID"
