#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

ENV_FILE="$ROOT_DIR/.env.deploy"

# Pre-scan --env-file so it loads before CLI overrides are parsed
ARGS=("$@")
for ((i = 0; i < ${#ARGS[@]}; i++)); do
  if [[ "${ARGS[$i]}" == "--env-file" ]]; then
    if ((i + 1 >= ${#ARGS[@]})); then
      echo "Error: missing value for --env-file" >&2
      exit 1
    fi
    ENV_FILE="${ARGS[$((i + 1))]}"
    if [[ "$ENV_FILE" != /* ]]; then
      ENV_FILE="$ROOT_DIR/$ENV_FILE"
    fi
    if [[ ! -f "$ENV_FILE" ]]; then
      echo "Error: env file not found: $ENV_FILE" >&2
      exit 1
    fi
  fi
done

if [[ -f "$ENV_FILE" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  set +a
fi

DEPLOY_HOST="${NUBO_DEPLOY_HOST:-}"
DEPLOY_DIR="${NUBO_DEPLOY_DIR:-}"
TMUX_SESSION="${NUBO_TMUX_SESSION:-nubo}"
TMUX_WINDOW="${NUBO_TMUX_WINDOW:-frontend}"
DEPLOY_PORT="${NUBO_DEPLOY_PORT:-3000}"
REMOTE_BRANCH="${NUBO_DEPLOY_REMOTE_BRANCH:-}"
OVERLAY_PATHS="${NUBO_DEPLOY_OVERLAY_PATHS:-}"
WEB_RUNTIME="${NUBO_DEPLOY_RUNTIME:-node}"
SKIP_BUILD=0
SYNC_ONLY=0
SKIP_GIT_SYNC=0

usage() {
  cat <<'EOF'
Usage: scripts/deploy-frontend.sh [options]

Build NUBO frontend locally, sync .output to a remote server via rsync,
and restart the production Node server inside a tmux window (with automatic
rollback to .output.prev if the health check fails).

Options:
  --env-file <path>          Load deploy settings from a specific env file (default: .env.deploy)
  --host <user@host>         SSH target (or set NUBO_DEPLOY_HOST)
  --dir <remote-dir>         Remote NUBO directory (or set NUBO_DEPLOY_DIR)
  --session <name>           Remote tmux session name (default: nubo)
  --window <name>            Remote tmux window name (default: frontend)
  --port <port>              Localhost port for remote health check (default: 3000)
  --remote-branch <branch>   Before build, fast-forward remote main and merge into <branch>
  --runtime <node|bun>       Runtime of the production server (default: node). Bun needs a CPU
                             with SSE4.2; the server falls back to Node when Bun cannot run
  --overlay-paths <paths>    Comma-separated remote paths (e.g. app/skins/custom-home)
                             to overlay into a temporary local build workspace before building
  --skip-git-sync            Skip remote git main/branch merge even if --remote-branch is set
  --skip-build               Skip local `npm run build` and sync existing .output
  --sync-only                Sync .output without restarting tmux
  -h, --help                 Show this help message

You can save defaults in a gitignored `.env.deploy` (or `.env.deploy.<site>`) file:
  NUBO_DEPLOY_HOST=root@example.com
  NUBO_DEPLOY_DIR=/var/www/nubo
  NUBO_TMUX_SESSION=nubo
  NUBO_TMUX_WINDOW=frontend
  NUBO_DEPLOY_PORT=3000
  NUBO_DEPLOY_REMOTE_BRANCH=internal
  NUBO_DEPLOY_OVERLAY_PATHS=app/skins/custom-home
  NUBO_DEPLOY_RUNTIME=node
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --env-file)
      shift 2
      ;;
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
    --remote-branch)
      REMOTE_BRANCH="${2:?missing value for --remote-branch}"
      shift 2
      ;;
    --runtime)
      WEB_RUNTIME="${2:?missing value for --runtime}"
      shift 2
      ;;
    --overlay-paths)
      OVERLAY_PATHS="${2:?missing value for --overlay-paths}"
      shift 2
      ;;
    --skip-git-sync)
      SKIP_GIT_SYNC=1
      shift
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

if [[ "$WEB_RUNTIME" != node && "$WEB_RUNTIME" != bun ]]; then
  echo "Error: --runtime (NUBO_DEPLOY_RUNTIME) must be node or bun." >&2
  exit 1
fi

for cmd in rsync ssh; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Error: required command '$cmd' not found." >&2
    exit 1
  fi
done

# Optional Step 1: Sync remote git main + merge into target branch (e.g. internal)
if [[ -n "$REMOTE_BRANCH" && "$SKIP_GIT_SYNC" -eq 0 ]]; then
  echo "==> Syncing remote git (${DEPLOY_HOST}:${DEPLOY_DIR}: main -> ${REMOTE_BRANCH})..."
  ssh -o BatchMode=yes "$DEPLOY_HOST" bash -s -- "$DEPLOY_DIR" "$REMOTE_BRANCH" <<'REMOTE_GIT'
set -euo pipefail
DEPLOY_DIR="$1"
REMOTE_BRANCH="$2"
cd "$DEPLOY_DIR"

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Error: Remote working tree in ${DEPLOY_DIR} is dirty. Clean or commit changes first." >&2
  git status -sb >&2
  exit 1
fi

ORIG_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
git fetch origin
git switch main
git pull --ff-only origin main
git switch "$REMOTE_BRANCH"

if ! git merge --no-edit main; then
  echo "Error: Merge conflict merging main into ${REMOTE_BRANCH}. Aborting merge." >&2
  git merge --abort || true
  git switch "$ORIG_BRANCH" >/dev/null 2>&1 || true
  exit 1
fi

echo "Remote git synced: $(git rev-parse --short HEAD) on branch ${REMOTE_BRANCH}"
REMOTE_GIT
fi

# Step 2: Build locally (directly in ROOT_DIR, or in a clean temp workspace when overlays exist)
STAGING_DIR=""
cleanup() {
  if [[ -n "$STAGING_DIR" && -d "$STAGING_DIR" ]]; then
    rm -rf "$STAGING_DIR"
  fi
}
trap cleanup EXIT

BUILD_OUTPUT_DIR="$ROOT_DIR/.output"

if [[ "$SKIP_BUILD" -eq 0 ]]; then
  if [[ -n "$OVERLAY_PATHS" ]]; then
    STAGING_DIR="$(mktemp -d "${TMPDIR:-/tmp}/nubo-deploy-build.XXXXXX")"
    echo "==> Preparing isolated local build workspace with remote overlays (${OVERLAY_PATHS})..."
    rsync -a \
      --exclude='.git' \
      --exclude='node_modules' \
      --exclude='.output' \
      --exclude='.nuxt' \
      --exclude='.nitro' \
      --exclude='.cache' \
      --exclude='upload' \
      --exclude='public/upload' \
      --exclude='.env' \
      --exclude='.env.*' \
      "$ROOT_DIR/" "$STAGING_DIR/"
    ln -s "$ROOT_DIR/node_modules" "$STAGING_DIR/node_modules"

    IFS=',' read -ra OVERLAY_LIST <<< "$OVERLAY_PATHS"
    for rel_path in "${OVERLAY_LIST[@]}"; do
      rel_path="${rel_path#/}"
      rel_path="${rel_path%/}"
      [[ -z "$rel_path" ]] && continue
      echo "    Fetching overlay: ${DEPLOY_HOST}:${DEPLOY_DIR}/${rel_path}"
      mkdir -p "$STAGING_DIR/$(dirname "$rel_path")"
      rsync -az --delete \
        "${DEPLOY_HOST}:${DEPLOY_DIR}/${rel_path}/" \
        "$STAGING_DIR/${rel_path}/"
    done

    echo "==> Building frontend locally in isolated workspace (npm run build)..."
    (cd "$STAGING_DIR" && npm run build)
    BUILD_OUTPUT_DIR="$STAGING_DIR/.output"
  else
    echo "==> Building frontend locally (npm run build)..."
    npm run build
  fi
else
  echo "==> Skipping build (--skip-build); using existing .output"
fi

if [[ ! -f "$BUILD_OUTPUT_DIR/server/index.mjs" ]]; then
  echo "Error: ${BUILD_OUTPUT_DIR}/server/index.mjs not found. Run 'npm run build' first." >&2
  exit 1
fi

# Step 3: Sync .output to remote staging directory (.output-next)
echo "==> Syncing .output to ${DEPLOY_HOST}:${DEPLOY_DIR}/.output-next/ via rsync..."
rsync -az --delete \
  --human-readable \
  --stats \
  "$BUILD_OUTPUT_DIR/" \
  "${DEPLOY_HOST}:${DEPLOY_DIR}/.output-next/"

if [[ "$SYNC_ONLY" -eq 1 ]]; then
  echo "==> Swapping .output on ${DEPLOY_HOST} (--sync-only, skipping tmux restart)..."
  ssh -o BatchMode=yes "$DEPLOY_HOST" bash -s -- "$DEPLOY_DIR" <<'REMOTE_SWAP'
set -euo pipefail
DEPLOY_DIR="$1"
cd "$DEPLOY_DIR"
rm -rf .output-prev
if [[ -d .output ]]; then
  mv .output .output-prev
fi
mv .output-next .output
REMOTE_SWAP
  echo "==> Sync complete."
  exit 0
fi

# Step 4: Swap .output atomically, restart only the frontend tmux window, health-check with auto-rollback
echo "==> Swapping .output and restarting tmux ${TMUX_SESSION}:${TMUX_WINDOW} on ${DEPLOY_HOST}..."
ssh -o BatchMode=yes "$DEPLOY_HOST" bash -s -- "$DEPLOY_DIR" "$TMUX_SESSION" "$TMUX_WINDOW" "$DEPLOY_PORT" "$WEB_RUNTIME" <<'REMOTE_RESTART'
set -euo pipefail
DEPLOY_DIR="$1"
TMUX_SESSION="$2"
TMUX_WINDOW="$3"
DEPLOY_PORT="$4"
WEB_RUNTIME="$5"

cd "$DEPLOY_DIR"

if [[ ! -f .env ]]; then
  echo "Error: ${DEPLOY_DIR}/.env not found on remote server." >&2
  exit 1
fi

# Bun은 SSE4.2가 없는 CPU에서 실행되지 않는다. 실제로 실행해 보고 안 되면 Node를 쓴다.
if [[ "$WEB_RUNTIME" == bun ]] && ! PATH="$HOME/.bun/bin:$PATH" bun --version >/dev/null 2>&1; then
  echo "Bun cannot run on this server; using Node instead." >&2
  WEB_RUNTIME=node
fi

stop_frontend_window() {
  if tmux has-session -t "$TMUX_SESSION" 2>/dev/null; then
    local win_id
    win_id="$(tmux list-windows -t "$TMUX_SESSION" -F '#{window_id} #{window_name}' | awk -v w="$TMUX_WINDOW" '$2 == w {print $1; exit}')"
    if [[ -n "$win_id" ]]; then
      echo "Stopping existing tmux window ${TMUX_SESSION}:${TMUX_WINDOW} (${win_id})..."
      tmux send-keys -t "$win_id" C-c
      sleep 1
      tmux kill-window -t "$win_id" 2>/dev/null || true
    fi
  fi
}

start_frontend_window() {
  if ! tmux has-session -t "$TMUX_SESSION" 2>/dev/null; then
    tmux new-session -d -s "$TMUX_SESSION" -n "$TMUX_WINDOW" -c "$DEPLOY_DIR"
  else
    tmux new-window -d -t "$TMUX_SESSION" -n "$TMUX_WINDOW" -c "$DEPLOY_DIR"
  fi
  local start_cmd='export NVM_DIR="$HOME/.nvm"; [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"; NODE_ENV=production node --env-file=.env .output/server/index.mjs'
  # 되돌린 옛 빌드에는 start.mjs가 없을 수 있다.
  if [[ "$WEB_RUNTIME" == bun && -f .output/server/start.mjs ]]; then
    start_cmd='PATH="$HOME/.bun/bin:$PATH" NODE_ENV=production bun --no-env-file .output/server/start.mjs .env'
  fi
  tmux send-keys -t "${TMUX_SESSION}:${TMUX_WINDOW}" "$start_cmd" C-m
}

wait_healthy() {
  for _ in $(seq 1 20); do
    local code
    code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${DEPLOY_PORT}/health" || true)"
    if [[ "$code" == "200" ]]; then
      return 0
    fi
    code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${DEPLOY_PORT}/" || true)"
    if [[ "$code" == "200" || "$code" == "301" || "$code" == "302" ]]; then
      return 0
    fi
    sleep 1
  done
  return 1
}

stop_frontend_window

# Swap .output atomically while keeping one previous backup (.output-prev)
rm -rf .output-prev
if [[ -d .output ]]; then
  mv .output .output-prev
fi
mv .output-next .output

start_frontend_window

echo "Waiting for frontend server on http://127.0.0.1:${DEPLOY_PORT}/ ..."
if wait_healthy; then
  echo "Frontend is up (HTTP 200) on port ${DEPLOY_PORT}."
  exit 0
fi

echo "Error: New frontend failed health check within 20s." >&2
echo "--- Recent tmux output (${TMUX_SESSION}:${TMUX_WINDOW}) ---" >&2
tmux capture-pane -pt "${TMUX_SESSION}:${TMUX_WINDOW}" -S -40 >&2 || true

if [[ -d .output-prev ]]; then
  echo "Rolling back to .output-prev..." >&2
  stop_frontend_window
  rm -rf .output-failed
  mv .output .output-failed
  mv .output-prev .output
  start_frontend_window
  if wait_healthy; then
    echo "Rollback succeeded; previous frontend is running again." >&2
  else
    echo "Rollback also failed health check! Manual intervention required." >&2
  fi
fi
exit 1
REMOTE_RESTART

echo "==> Deploy complete!"
