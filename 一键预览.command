#!/bin/bash
# 双击本文件 → 启动本地预览并打开 Chrome
# 预览期间请保持此终端窗口开着；关掉窗口即停止服务
# 每次启动会结束旧进程并带防缓存参数，确保看到最新改动

set -e
cd "$(dirname "$0")"

PORT=5173
STAMP=$(date +%s)
BASE_URL="http://127.0.0.1:${PORT}/"
URL="${BASE_URL}?v=${STAMP}"

# 补全常见 Node 安装路径（Homebrew / nvm / fnm）
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  # shellcheck source=/dev/null
  . "$HOME/.nvm/nvm.sh"
fi
if command -v fnm >/dev/null 2>&1; then
  eval "$(fnm env)"
fi

free_port() {
  local pids
  pids=$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)
  if [ -z "$pids" ]; then
    return 0
  fi
  echo "释放端口 ${PORT}（结束旧预览进程）…"
  # shellcheck disable=SC2086
  kill $pids 2>/dev/null || true
  sleep 0.4
  pids=$(lsof -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)
  if [ -n "$pids" ]; then
    # shellcheck disable=SC2086
    kill -9 $pids 2>/dev/null || true
    sleep 0.3
  fi
}

open_in_chrome() {
  local i
  for i in $(seq 1 60); do
    if curl -sf -o /dev/null --max-time 1 "$BASE_URL"; then
      open -a "Google Chrome" "$URL" 2>/dev/null || open "$URL"
      return 0
    fi
    sleep 0.25
  done
  open -a "Google Chrome" "$URL" 2>/dev/null || open "$URL"
}

free_port

echo "正在启动本地预览：$URL"
echo "请保持本窗口开着；关闭窗口会停止服务。"
echo ""

open_in_chrome &

if command -v npm >/dev/null 2>&1 && [ -f package.json ]; then
  if [ ! -d node_modules ]; then
    echo "首次运行：安装依赖…"
    npm install
  fi
  echo "使用 Vite（npm run dev）…"
  echo "源文件改动会自动热更新；若样式未变可 Cmd+Shift+R 强刷。"
  npm run dev -- --host 127.0.0.1 --port "$PORT" --force
  exit $?
fi

echo "未找到 npm，改用 Python 本地服务…"
exec python3 - "$PORT" <<'PY'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys

ROOT = Path.cwd()
PUBLIC = ROOT / 'public'
PORT = int(sys.argv[1])

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        # 本地预览禁用缓存，避免看不到最新 CSS/HTML
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def translate_path(self, path):
        path = path.split('?', 1)[0].split('#', 1)[0]
        if path in ('', '/'):
            return str(ROOT / 'index.html')
        rel = path.lstrip('/')
        for base in (PUBLIC, ROOT):
            candidate = (base / rel).resolve()
            try:
                candidate.relative_to(base.resolve())
            except ValueError:
                continue
            if candidate.exists():
                return str(candidate)
        return str(PUBLIC / rel)

    def log_message(self, fmt, *args):
        print("[%s] %s" % (self.log_date_time_string(), fmt % args), flush=True)

print(f'Serving on http://127.0.0.1:{PORT}/ (no-cache)', flush=True)
ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
PY
