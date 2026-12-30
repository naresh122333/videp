# 20 GitHub repos for a YouTube studio

Source: [post by @AveryRunsAI on X](https://x.com/AveryRunsAI/status/2137901635258941441).
Saved 2026-12-30. The links and purposes are as supplied.

| # | Repo | Purpose |
|---|---|---|
| 1 | [Rea Video](https://github.com/JuneYaooo/rea-video) | Analyse viral videos |
| 2 | [Popost](https://github.com/PopostAI/popost) | Recreate social media content |
| 3 | [Cinecode](https://github.com/sarpstar/cinecode) | AI filmmaking |
| 4 | [Explainer Video](https://github.com/doorlessai/explainer-video) | 100+ animation styles |
| 5 | [Three.js](https://github.com/mrdoob/three.js) | 3D animation |
| 6 | [Blender MCP](https://github.com/ahujasid/mcp-for-blender) | AI-controlled Blender |
| 7 | [Papercraft](https://github.com/xikhar/papercraft) | Paper-style animation |
| 8 | [C++ 3D Styles](https://github.com/petergpt/cpp-3d-styles) | 630 animation styles |
| 9 | [Manim](https://github.com/3b1b/manim) | Mathematical animations |
| 10 | [Animation Skills](https://github.com/artemnovitckii/claude-animation-skills) | Cartoon animations |
| 11 | [Shorts Studio](https://github.com/fahniazz/shorts-studio-skills) | YouTube Shorts creation |
| 12 | [Line Art](https://github.com/JDhruv14/line-art-animation) | Animated drawings |
| 13 | [ComfyUI](https://github.com/Comfy-Org/ComfyUI) | AI image and video generation |
| 14 | [Voicebox](https://github.com/jamiepine/voicebox) | AI voiceovers |
| 15 | [ACE Music](https://github.com/ACE-Music/ACE-Music-V1-Flash) | AI music generation |
| 16 | [Scarlet](https://github.com/Forward-Future/scarlet) | Automatic video editing |
| 17 | [HyperFrames](https://github.com/heygen-com/hyperframes) | AI video creation |
| 18 | [Remotion](https://github.com/remotion-dev/remotion) | Programmatic video generation |
| 19 | [NeonClipping](https://github.com/iamajmeena/neonclipping) | Long videos into Shorts |
| 20 | [FFmpeg](https://github.com/FFmpeg/FFmpeg) | Video and audio processing |

## Plugging them into Claude Code

```bash
./scripts/install-youtube-studio.sh
```

This adds the marketplace in `.claude-plugin/marketplace.json` and installs its plugins for your user.
Upstream repos are pinned to exact commits and were only skimmed, not audited. Then start a new session.

| Connection | Tools |
|---|---|
| Works after install | Rea Video, Popost, Cinecode, Explainer Video, Papercraft, C++ 3D Styles, Manim, Animation Skills, Shorts Studio, Line Art, HyperFrames, Three.js, FFmpeg |
| Remotion | Not in this marketplace. Use the Remotion plugin from claude.ai |
| Needs its app running on the same computer | Blender (plus its MCP add-on), Voicebox, NeonClipping, ComfyUI |
| Needs its CLI and about 13 GB of models | ACE Music |
| Guides only | Scarlet: its skills are written for the Scarlet app |

Good to know:

- On Debian or Ubuntu, Manim first needs: `sudo apt-get install -y libcairo2-dev libpango1.0-dev pkg-config python3-dev build-essential`.
- The installer also installs the `popost`, `rea-video` and `manim` commands. It needs Node.js and uv.
- Some features need your own API keys (for example ElevenLabs or Gemini).
- Cinecode adds hooks that check prompts and tool calls once its skill has run in a session.
- Popost updates itself in the background; set `POPOST_NO_AUTO_UPDATE=1` to stop that.
- Popost and NeonClipping (AGPL) have licence terms that matter if you resell or host them.
- To switch one off: `claude plugin disable <name>@youtube-studio`.
