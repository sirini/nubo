#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# Optional gitignored local deploy config (.env.deploy)
if [[ -f "$ROOT_DIR/.env.deploy" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env.deploy"
  set +a
fi

DEPLOY_HOST="${NUBO_DEPLOY_HOST:-}"
DEPLOY_DIR="${NUBO_DEPLOY_DIR:-}"
TMUX_SESSION="${NUBO_TMUX_SESSION:-nubo}"
TMUX_WINDOW="${NUBO_TMUX_WINDOW:-frontend}"
DEPLOY_PORT="${NUBO_DEPLOY_PORT:-3000}"
SKIP_BUILD=0
SYNC_ONLY=0

usage() {
  cat <<'EOF'
Usage: scripts/deploy-frontend.sh [options]

Build NUBO frontend locally, sync .output to a remote server via rsync,
and restart the production Node server inside a tmux window.

Options:
  --host <user@host>      SSH target (or set NUBO_DEPLOY_HOST)
  --dir <remote-dir>      Remote NUBO directory (or set NUBO_DEPLOY_DIR)
  --session <name>        Remote tmux session name (default: nubo)
  --window <name>         Remote tmux window name (default: frontend)
  --port <port>           Localhost port for remote health check (default: 3000)
  --skip-build            Skip local `npm run build` and sync existing .output
  --sync-only             Sync .output without restarting tmux
  -h, --help              Show this help message

You can save defaults in a gitignored `.env.deploy` file in the repo root:
  NUBO_DEPLOY_HOST=root@example.com
  NUBO_DEPLOY_DIR=/var/www/nubo
  NUBO_TMUX_SESSION=nubo
  NUBO_TMUX_WINDOW=frontend
  NUBO_DEPLOY_PORT=3000
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --host)
      DEPLOY_HOST="${2:?missing value for --host}"
      shift 2
      ;;
    --dir)
      DEPLOY_DIR="${2:?missing value for --dir}"
      shift 2
      ;;
    --session)
      TMUX_SESSION="${2:?missing value for --session}"
      shift 2
      ;;
    --window)
      TMUX_WINDOW="${2:?missing value for --window}"
      shift 2
      ;;
    --port)
      DEPLOY_PORT="${2:?missing value for --port}"
      shift 2
      ;;
    --skip-build)
      SKIP_BUILD=1
      shift
      ;;
    --sync-only)
      SYNC_ONLY=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
done

if [[ -z "$DEPLOY_HOST" || -z "$DEPLOY_DIR" ]]; then
  echo "Error: --host (NUBO_DEPLOY_HOST) and --dir (NUBO_DEPLOY_DIR) are required." >&2
  usage >&2
  exit 1
fi

for cmd in rsync ssh; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Error: required command '$cmd' not found." >&2
    exit 1
  fi
done

if [[ "$SKIP_BUILD" -eq 0 ]]; then
  echo "==> Building frontend locally (npm run build)..."
  npm run build
else
  echo "==> Skipping build (--skip-build); using existing .output"
fi

if [[ ! -f "$ROOT_DIR/.output/server/index.mjs" ]]; then
  echo "Error: .output/server/index.mjs not found. Run 'npm run build' first." >&2
  exit 1
fi

echo "==> Syncing .output to ${DEPLOY_HOST}:${DEPLOY_DIR}/.output.next/ via rsync..."
rsync -az --delete \
  --human-readable \
  --stats \
  "$ROOT_DIR/.output/" \
  "${DEPLOY_HOST}:${DEPLOY_DIR}/.output.next/"

if [[ "$SYNC_ONLY" -eq 1 ]]; then
  echo "==> Swapping .output on ${DEPLOY_HOST} (--sync-only, skipping tmux restart)..."
  ssh -o BatchMode=yes "$DEPLOY_HOST" bash -s -- "$DEPLOY_DIR" <<'REMOTE_SWAP'
set -euo pipefail
DEPLOY_DIR="$1"
cd "$DEPLOY_DIR"
rm -rf .output.prev
if [[ -d .output ]]; then
  mv .output .output.prev
fi
mv .output.next .output
REMOTE_SWAP
  echo "==> Sync complete."
  exit 0
fi

echo "==> Swapping .output and restarting tmux ${TMUX_SESSION}:${TMUX_WINDOW} on ${DEPLOY_HOST}..."
ssh -o BatchMode=yes "$DEPLOY_HOST" bash -s -- "$DEPLOY_DIR" "$TMUX_SESSION" "$TMUX_WINDOW" "$DEPLOY_PORT" <<'REMOTE_RESTART'
set -euo pipefail
DEPLOY_DIR="$1"
TMUX_SESSION="$2"
TMUX_WINDOW="$3"
DEPLOY_PORT="$4"

cd "$DEPLOY_DIR"

if [[ ! -f .env ]]; then
  echo "Error: ${DEPLOY_DIR}/.env not found on remote server." >&2
  exit 1
fi

# Stop existing frontend tmux window if it exists (never touch other windows such as goapi)
if tmux has-session -t "$TMUX_SESSION" 2>/dev/null; then
  if tmux list-windows -t "$TMUX_SESSION" -F '#{window_name}' | grep -Fxq "$TMUX_WINDOW"; then
    echo "Stopping existing tmux window ${TMUX_SESSION}:${TMUX_WINDOW}..."
    tmux send-keys -t "${TMUX_SESSION}:${TMUX_WINDOW}" C-c
    sleep 1
    tmux kill-window -t "${TMUX_SESSION}:${TMUX_WINDOW}" 2>/dev/null || true
  fi
fi

# Swap .output atomically while keeping one previous backup (.output.prev)
rm -rf .output.prev
if [[ -d .output ]]; then
  mv .output .output.prev
fi
mv .output.next .output

# Ensure tmux session exists, then create the frontend window
if ! tmux has-session -t "$TMUX_SESSION" 2>/dev/null; then
  tmux new-session -d -s "$TMUX_SESSION" -n "$TMUX_WINDOW" -c "$DEPLOY_DIR"
else
  tmux new-window -d -t "$TMUX_SESSION" -n "$TMUX_WINDOW" -c "$DEPLOY_DIR"
fi

START_CMD='export NVM_DIR="$HOME/.nvm"; [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"; NODE_ENV=production node --env-file=.env .output/server/index.mjs'
tmux send-keys -t "${TMUX_SESSION}:${TMUX_WINDOW}" "$START_CMD" C-m

# Wait for Nitro server to respond on localhost
echo "Waiting for frontend server on http://127.0.0.1:${DEPLOY_PORT}/ ..."
for i in $(seq 1 20); do
  CODE="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${DEPLOY_PORT}/" || true)"
  if [[ "$CODE" == "200" || "$CODE" == "301" || "$CODE" == "302" ]]; then
    echo "Frontend is up (HTTP ${CODE}) on port ${DEPLOY_PORT}."
    exit 0
  fi
  sleep 1
done

echo "Error: Frontend did not become healthy within 20s." >&2
echo "--- Recent tmux output (${TMUX_SESSION}:${TMUX_WINDOW}) ---" >&2
tmux capture-pane -pt "${TMUX_SESSION}:${TMUX_WINDOW}" -S -40 >&2 || true
exit 1
REMOTE_RESTART

echo "==> Deploy complete!"
