# Class 7 Physics video series

Book: NCERT *Curiosity*, Class 7 Science. Each video is made twice: Telugu (with English science terms) and English.
Look: 3D animation built for the topic. Full lesson 16:9, Shorts 9:16.
Headings for chapters 3, 8, 11 and 12 come from the NCERT PDFs. Chapter 7's PDF could not be opened, so its topics
come from StudyRankers' notes and need checking against the book.

| Chapter | Full lesson | Shorts (one idea each) |
|---|---|---|
| 3 Electricity: Circuits and their Components | Torch, cell, battery, lamp and LED, circuit, switch, circuit diagrams, conductors and insulators | 1 How does a bulb glow? (pilot) · 2 Cell or battery? · 3 Why an LED works one way round · 4 Circuit symbols · 5 Conductors and insulators |
| 7 Heat Transfer in Nature | Conduction, convection, land and sea breeze, radiation, water cycle and seepage | 6 Why a metal spoon gets hot · 7 Convection in water · 8 Sea breeze and land breeze · 9 Heat from the Sun · 10 Water cycle |
| 8 Measurement of Time and Motion | Old clocks, pendulum, second, speed, uniform and non-uniform motion | 11 How people told time · 12 Pendulum time period · 13 Speed = distance ÷ time · 14 Uniform or non-uniform? |
| 11 Light: Shadows and Reflections | Light sources, straight-line travel, materials, shadows, reflection, plane mirror, pinhole camera, periscope, kaleidoscope | 15 Light travels straight · 16 How shadows form · 17 Mirror left and right · 18 Pinhole camera · 19 Periscope |
| 12 Earth, Moon, and the Sun | Rotation, revolution, night sky, seasons, eclipses | 20 Day and night · 21 Why seasons change · 22 Solar eclipse · 23 Lunar eclipse |

Total: 5 full lessons and 23 Shorts, each in 2 languages.

## Making a video again

In `pilot/`: `npm install`, then `uv run --no-project --with edge-tts voice.py te en`, then `node render.cjs te` (or `en`). Needs Playwright with Chromium and FFmpeg.
Narration text is in `pilot/script.json`. The voices come from Microsoft Edge's online read-aloud service through the unofficial
`edge-tts` tool, so check its terms before earning money from the videos.

## Full lessons

`engine/` holds the shared 3D parts, narration and renderer. Each lesson folder has `script.json` (words) and `scenes.js` (pictures).
From this folder, after `npm install`:

1. `uv run --no-project --with edge-tts engine/voice.py ch3-electricity te en`
2. `engine/sheet.sh ch3-electricity te` makes one still per spoken line, for checking
3. `node engine/render.cjs ch3-electricity te` makes the video

A stopped render continues from where it was. Delete `build/f_te` (or `f_en`) before rendering again after a change.

Chapter 3 Shorts 2 to 5 are in `ch3-shorts/`. They reuse the lesson's scenes in 9:16, for example `node engine/render.cjs ch3-shorts/3-led-one-way te`.
