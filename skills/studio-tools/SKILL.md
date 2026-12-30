---
name: studio-tools
description: Choose between the installed YouTube studio tools, and use the ones that have no plugin of their own - ComfyUI (AI images and video through its local HTTP API), Three.js (3D scenes rendered to video) and FFmpeg (cutting, joining, converting, audio). Use when the user asks which video tool to use, or names ComfyUI, Three.js or FFmpeg.
---

# Studio tools

## Pick a tool

| Job | Use |
|---|---|
| Work out how a video was made | rea-video |
| Remake a social post or video | popost |
| Short film in code | cinecode |
| Explainer in a known channel style | explainer-video, animation-skills |
| Paper, line-art or C++ 3D look | papercraft, line-art-animation, cpp-3d-styles |
| Maths animation | manim-video |
| Programmatic video | hyperframes, Remotion |
| Real 3D modelling | mcp-for-blender (Blender must be open) |
| Shorts | shorts-studio, neonclipping (its app must be running) |
| Editing decisions | scarlet guides (written for the Scarlet app; apply the advice with FFmpeg elsewhere) |
| Voice, music | voicebox (its app must be running), acemusic (needs its CLI and models) |

Before relying on a tool that needs an app, check that the app is reachable. If it is not, say so.

## ComfyUI

ComfyUI is a separate app, by default at `http://127.0.0.1:8188`. It needs downloaded models and, in practice, a GPU.

1. Check it: `curl -sf http://127.0.0.1:8188/system_stats`. If that fails, ask the user to start ComfyUI.
2. Get a workflow in API format (exported from ComfyUI). Do not invent node or model names: look them up at `/object_info`.
3. Queue it: `POST /prompt` with `{"prompt": <workflow>}`. The reply holds `prompt_id`.
4. Poll `/history/<prompt_id>`, then download each output from `/view?filename=...&subfolder=...&type=...`.

## Three.js

Install it in the video's own folder with `npm install three`. To render video, make animation a pure function of time
(`renderAt(t)`, seeded randomness, no wall clock), step through frames in headless Chromium, save each frame, then
encode them with FFmpeg. Wait for textures and fonts before the first frame.

## FFmpeg

Check it with `ffmpeg -version`, and inspect inputs with `ffprobe` first. Never overwrite source footage.

- Frames to MP4: `ffmpeg -framerate 30 -i f_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 18 out.mp4`
- Accurate cut: `ffmpeg -ss 5 -i in.mp4 -t 10 -c:v libx264 -c:a aac cut.mp4`
- Vertical crop: `-vf "crop=ih*9/16:ih,scale=1080:1920"`
- Loudness for YouTube: `-af loudnorm=I=-14:TP=-1.5:LRA=11`

In this repository, prefer the scripts in `helpers/` for cutting talking-head footage.
