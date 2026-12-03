#!/usr/bin/env bash
# Chunked render: every chunk is its own `remotion render` run, so a crash or a tool time-out costs one chunk, not the whole video.
# usage: tools/render_chunks.sh <CompId> <outDir> A:0-946 B:947-1094 ...      (chunk boundaries = scene cuts)
# optional: WAIT_FOR='<pgrep -f regex>' queues this behind a render that is already running; chunks that already exist are skipped.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; COMP="$1"; mkdir -p "$2"; OUT="$(cd "$2" && pwd)"; shift 2
GL="$(cat "$ROOT/.gl-flag" 2>/dev/null || echo swangle)"
if [ -n "${WAIT_FOR:-}" ]; then while pgrep -f "$WAIT_FOR" >/dev/null; do sleep 15; done; fi
cd "$ROOT/engine" || exit 1
for spec in "$@"; do
  n="${spec%%:*}"; fr="${spec#*:}"
  if [ -s "$OUT/$n.mp4" ]; then echo "skip $n (exists)"; continue; fi
  start=$(date +%s)
  npx remotion render "$COMP" "$OUT/$n.mp4" --frames="$fr" --gl="$GL" --concurrency=4 --muted --jpeg-quality=92 --log=info > "$OUT/$n.log" 2>&1
  echo "$n frames $fr exit $? in $(( $(date +%s) - start ))s"
done
echo ALL-CHUNKS-DONE
