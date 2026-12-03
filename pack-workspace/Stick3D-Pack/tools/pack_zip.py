#!/usr/bin/env python3
"""Build the updated pack zip that goes to the user after every video.
usage: python3 tools/pack_zip.py <out.zip>
Keeps everything a fresh machine needs (engine source, rules, tools, every video folder, 99-exports); leaves out what
`bash 00-setup/setup.sh` regenerates (node_modules, sfx/, .gl-flag, ENV-REPORT.md) and render scratch (chunks, logs, duplicate wavs)."""
import fnmatch, os, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME = os.path.basename(ROOT)
SKIP_DIRS = {"node_modules", ".git", "__MACOSX", "sfx", "chunks", ".cache"}
SKIP_TOP = {"engine/out"}
SKIP_GLOBS = ["*.log", ".DS_Store", ".gl-flag", "ENV-REPORT.md", "02-videos/*/out/*.wav", "*/out/video-only.mp4"]

def skip(rel: str, is_dir: bool) -> bool:
    if rel in SKIP_TOP or os.path.basename(rel) in SKIP_DIRS and is_dir:
        return True
    return not is_dir and any(fnmatch.fnmatch(rel, g) or fnmatch.fnmatch(os.path.basename(rel), g) for g in SKIP_GLOBS)

def main(out: str) -> None:
    n = size = 0
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for d, dirs, files in os.walk(ROOT):
            rel_d = os.path.relpath(d, ROOT).replace(os.sep, "/")
            dirs[:] = sorted(x for x in dirs if not skip(x if rel_d == "." else f"{rel_d}/{x}", True))
            for f in sorted(files):
                rel = f if rel_d == "." else f"{rel_d}/{f}"
                if skip(rel, False):
                    continue
                z.write(os.path.join(d, f), f"{NAME}/{rel}"); n += 1; size += os.path.getsize(os.path.join(d, f))
    print(f"{out}: {n} files, {size / 1e6:.1f} MB raw, {os.path.getsize(out) / 1e6:.1f} MB zipped")

if __name__ == "__main__":
    main(sys.argv[1])
