#!/usr/bin/env bash
# Install the YouTube studio plugins into Claude Code (user scope). Safe to re-run.
set -uo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
command -v claude >/dev/null || { echo "Claude Code CLI not found" >&2; exit 1; }
claude plugin marketplace add "$root" || claude plugin marketplace update youtube-studio || exit 1
failed=()
for p in studio-core rea-video popost cinecode explainer-video mcp-for-blender papercraft \
         cpp-3d-styles animation-skills shorts-studio line-art-animation voicebox acemusic \
         scarlet hyperframes neonclipping; do
  claude plugin install "$p@youtube-studio" --scope user </dev/null || failed+=("$p")
done
# Command-line tools that the Popost, Rea Video and Manim skills call.
if command -v npm >/dev/null; then npm install -g --no-fund --no-audit popost@4.6.36 || failed+=("popost CLI"); else failed+=("popost CLI (needs Node.js)"); fi
if command -v uv >/dev/null; then
  uv tool install --quiet "git+https://github.com/JuneYaooo/rea-video@fc2879f92e7392311aa312bbba2fe5c1a7c30362" || failed+=("rea-video CLI")
  uv tool install --quiet manim || failed+=("manim (needs the cairo and pango libraries)")
else failed+=("rea-video and manim CLIs (need uv)"); fi
command -v ffmpeg >/dev/null || failed+=("ffmpeg is not on PATH")
if ((${#failed[@]})); then printf 'Not ready: %s\n' "${failed[@]}" >&2; exit 1; fi
echo "All installed. Start a new Claude Code session to use them."
