# Travel map reel

Turns a list of trips into a vertical reel: hook, globe zoom, every trip drawn on a satellite-style map with running
totals, a map of the whole year, and a closing line.

    uv run --no-project travel_reel.py sample.json                  # 1080x1920
    uv run --no-project travel_reel.py sample.json --size 4k        # 2160x3840, slower
    uv run --no-project travel_reel.py sample.json --still 5,12,20  # only check frames at these seconds

Needs [uv](https://docs.astral.sh/uv/), FFmpeg, and Linux or macOS. Videos are written to `out/`. The first run for an
area downloads terrain data.

## Trips file

Copy `sample.json` (its trips are made up) and change it.

| Setting | Meaning |
|---|---|
| `trips[].date` | Text on the top card |
| `trips[].stops` | Places in order. Repeat the first one at the end for a return trip |
| `trips[].by` | One of `car` `train` `bus` `bike` `flight` `boat` `walk` `cycle`, or a list with one for each leg |
| `trips[].km` | Real distance of the trip. Without it, the distance is **estimated** from straight lines |
| `country` | Two-letter code that limits the place search, such as `IN`. Leave it out for trips abroad |
| `places` | `"Name": [latitude, longitude]` for places that are not found, or found wrongly. The run prints what it found |
| `text` | `hook`, `hook2`, `title`, `outro` |
| `hook_clip`, `outro_clip` | `{"file": "media/me.mp4", "start": 2}`. Without them, the globe and the map are used |
| `music` | Audio file. Without it the reel is silent, ready for a sound added in Instagram or YouTube |
| `hook_seconds`, `trips_seconds` | Length of the opening and of all trips together |

## Credits

Colour: NASA Blue Marble. Terrain: [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/) (its sources ask
for attribution). Place names: GeoNames, CC BY 4.0. Icons: Noto Emoji, Apache 2.0. Font: DejaVu.
