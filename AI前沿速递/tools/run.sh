#!/usr/bin/env bash
# 找 node 并执行给定脚本。优先 NODE_BIN/PATH，其次 DSH 运行时目录（用 $HOME 推导，不写死用户名）
set -u
if [ -n "${NODE_BIN:-}" ] && [ -x "$NODE_BIN" ]; then exec "$NODE_BIN" "$@"; fi
if command -v node >/dev/null 2>&1; then exec node "$@"; fi
for c in "$HOME"/.dsh/dsh-runtimes/*/dependencies/node/bin/node.exe; do
  [ -x "$c" ] && exec "$c" "$@"
done
echo "找不到 node：设置 NODE_BIN，或把 node 加入 PATH" >&2
exit 127
