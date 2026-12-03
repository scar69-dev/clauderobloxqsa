#!/usr/bin/env bash
# Stitch rendered chunks (stream copy) and mux the mixed audio (voice + SFX).
# usage: tools/stitch_chunks.sh <outDir> <audio.wav> <final.mp4> A B C D
set -eu
OUT="$(cd "$1" && pwd)"; AUDIO="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"; FINAL="$3"; shift 3
: > "$OUT/list.txt"; for n in "$@"; do echo "file '$OUT/$n.mp4'" >> "$OUT/list.txt"; done
ffmpeg -y -v error -f concat -safe 0 -i "$OUT/list.txt" -c copy "$OUT/video-only.mp4"
ffmpeg -y -v error -i "$OUT/video-only.mp4" -i "$AUDIO" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ac 2 -movflags +faststart "$FINAL"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of default=nw=1 "$FINAL"
