#!/usr/bin/env bash
# Contact sheets with one still per spoken line: engine/sheet.sh <lesson> <lang> [position 0..1 in the line]
cd "$(dirname "$0")/.." && B=$1/build && rm -f $B/still_$2_*.jpg
T=$(python3 -c "import json,sys;d=json.load(open('$B/$2.json'));p=float('${3:-0.93}');print(','.join(f\"{l['t']+(l['end']-l['t'])*p:.2f}\" for s in d['scenes'] for l in s['lines']))")
node engine/render.cjs $1 $2 $T && ffmpeg -y -v error -pattern_type glob -i "$B/still_$2_*.jpg" -vf "scale=640:-1,tile=${4:-4x4}:padding=4" $B/sheet_$2_%d.jpg && ls $B/sheet_$2_*
