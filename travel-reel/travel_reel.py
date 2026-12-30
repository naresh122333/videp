# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "pillow", "opencv-python-headless", "geonamescache>=2", "basemap-data"]
# ///
"""Make a vertical "my year of travel" map reel from a trips file.

    uv run --no-project travel_reel.py sample.json                 # 1080x1920
    uv run --no-project travel_reel.py sample.json --size 4k       # 2160x3840
    uv run --no-project travel_reel.py sample.json --still 5,12,20 # check frames only
"""
import argparse, json, math, subprocess, sys, unicodedata, urllib.request
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from importlib.metadata import files as dist_files
from multiprocessing import get_context
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
CACHE = HERE / "cache"
COLORS = ["#ffa51f", "#40e8d2", "#ff5c84", "#b4f03c", "#b388ff", "#ffe02e", "#46a8ff"]
# Straight-line distance -> rough travelled distance, used when a trip gives no "km".
DETOUR = {"flight": 1.0, "train": 1.2, "boat": 1.1}
DARK, BG = (18, 18, 22), (17, 17, 17)
FPS = 30
MAX_SCALE = 170.0  # most zoomed in, pixels per degree on a 1080-wide frame
GLOBE_SCALE = 7.2


def die(msg):
    sys.exit(f"error: {msg}")


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def ease(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * t * (t * (6 * t - 15) + 10)


# ---------------------------------------------------------------- trips

def plain(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s.lower()) if c.isalnum())


def find_places(names, given, country):
    found = {n: tuple(given[n]) for n in names if n in given}
    todo = [n for n in names if n not in found]
    if todo:
        import geonamescache
        cities = geonamescache.GeonamesCache(min_city_population=500).get_cities().values()
        exact, alt = {}, {}
        for c in cities:
            if country and c["countrycode"] != country:
                continue
            exact.setdefault(plain(c["name"]), []).append(c)
            for a in c["alternatenames"]:
                alt.setdefault(plain(a), []).append(c)
        for n in todo:
            hits = exact.get(plain(n)) or alt.get(plain(n))
            if not hits:
                continue
            best = max(hits, key=lambda c: c["population"])
            found[n] = (best["latitude"], best["longitude"])
            print(f"  {n}: {best['name']}, {best['countrycode']} "
                  f"({best['latitude']:.2f}, {best['longitude']:.2f})"
                  + (f"  <- {len(hits)} matches, took the largest" if len(hits) > 1 else ""))
    missing = [n for n in names if n not in found]
    if missing:
        die("places not found: " + ", ".join(missing)
            + '\nAdd each to "places" in the trips file, as "Name": [latitude, longitude]')
    return found


def dist_km(a, b):
    la, lo, lb, lp = map(math.radians, (*a, *b))
    h = math.sin((lb - la) / 2) ** 2 + math.cos(la) * math.cos(lb) * math.sin((lp - lo) / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def curve(a, b, n=48):
    """Gently bent path from a to b as (lat, lon); the way back bends to the other side."""
    k = math.cos(math.radians((a[0] + b[0]) / 2))
    dx, dy = (b[1] - a[1]) * k, b[0] - a[0]
    c = ((a[0] + b[0]) / 2 + dx * 0.16, (a[1] + b[1]) / 2 - dy * 0.16 / k)
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * np.array(a) + 2 * t * (1 - t) * np.array(c) + t ** 2 * np.array(b)


def load(path):
    cfg = json.loads(Path(path).read_text(encoding="utf-8"))
    if not cfg.get("trips"):
        die('the trips file has no "trips"')
    names = list(dict.fromkeys(p for t in cfg["trips"] for p in t["stops"]))
    cfg["pos"] = find_places(names, cfg.get("places", {}), cfg.get("country"))
    seen, km = set(), 0.0
    for i, t in enumerate(cfg["trips"]):
        if len(t["stops"]) < 2:
            die(f'trip {i + 1} needs at least two "stops"')
        by = t.get("by", "car")
        n = len(t["stops"]) - 1
        t["by"] = [by] * n if isinstance(by, str) else by
        if len(t["by"]) != n:
            die(f'trip {i + 1} ({t["date"]}): "by" needs one entry, or {n}')
        for b in t["by"]:
            if not (HERE / "icons" / f"{b}.png").exists():
                die(f'trip {i + 1}: unknown "by": {b}')
        pts = [cfg["pos"][s] for s in t["stops"]]
        legs = [dist_km(a, b) * DETOUR.get(m, 1.3) for a, b, m in zip(pts, pts[1:], t["by"])]
        if "km" in t:
            f = t["km"] / (sum(legs) or 1)
            legs = [x * f for x in legs]
        t["legs"], t["curves"] = legs, [curve(a, b) for a, b in zip(pts, pts[1:])]
        t["color"] = rgb(COLORS[i % len(COLORS)])
        t["km0"], t["seen0"] = km, set(seen)
        km += sum(legs)
        seen |= set(t["stops"])
        t["pts"] = np.concatenate(t["curves"])
    cfg["km"], cfg["nplaces"] = km, len(seen)
    return cfg


# ---------------------------------------------------------------- camera

def fit(pts, k_top=370, k_bot=1610, side=130):
    """Camera (lat, lon, pixels per degree) that shows all points between the two cards."""
    la, lo = pts[:, 0], pts[:, 1]
    lat, lon = (la.min() + la.max()) / 2, (lo.min() + lo.max()) / 2
    s = MAX_SCALE
    for _ in range(40):
        x, y, z = project(pts, (lat, lon, s), 1)
        if (z > 0.2).all() and x.min() >= side and x.max() <= 1080 - side and y.min() >= k_top and y.max() <= k_bot:
            break
        s *= 0.94
    return (lat, lon, s)


def project(pts, cam, k):
    lat0, lon0, s = cam
    la, lo = np.radians(pts[:, 0]), np.radians(pts[:, 1] - lon0)
    f, R = math.radians(lat0), math.degrees(s * k)
    x = np.cos(la) * np.sin(lo)
    y = np.sin(la) * math.cos(f) - np.cos(la) * np.cos(lo) * math.sin(f)
    z = np.sin(la) * math.sin(f) + np.cos(la) * np.cos(lo) * math.cos(f)
    return 540 * k + x * R, 990 * k - y * R, z


def mix(a, b, t):
    """Move between cameras. Scale changes evenly to the eye; a long move pulls back a little."""
    s = math.exp(math.log(a[2]) * (1 - t) + math.log(b[2]) * t)
    far = math.hypot(a[0] - b[0], a[1] - b[1]) * min(a[2], b[2]) / 1080
    s *= 1 - min(far * 0.25, 0.4) * math.sin(math.pi * t)
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, s)


def zoom_in(a, b, t):
    """Globe to region: the target drifts to the centre in step with the zoom."""
    s = math.exp(math.log(a[2]) * (1 - t) + math.log(b[2]) * t)
    u = (1 / a[2] - 1 / s) / (1 / a[2] - 1 / b[2]) if b[2] != a[2] else t
    return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, s)


# ---------------------------------------------------------------- earth

def blue_marble():
    p = next(f for f in dist_files("basemap-data") if f.name == "bmng.jpg").locate()
    return cv2.imread(str(p))[:, :, ::-1]


def merc(lat):
    return np.log(np.tan(np.pi / 4 + np.radians(lat) / 2))


def tile(z, x, y):
    p = CACHE / "terrain" / f"{z}_{x}_{y}.png"
    if not p.exists():
        url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x % 2 ** z}/{y}.png"
        for attempt in range(4):
            try:
                data = urllib.request.urlopen(url, timeout=30).read()
                break
            except OSError as e:
                if attempt == 3:
                    die(f"could not download terrain {url}: {e}")
        p.write_bytes(data)
    im = cv2.imread(str(p)).astype(np.float32)
    return im[:, :, 2] * 256 + im[:, :, 1] + im[:, :, 0] / 256 - 32768


def region(cams, k, world):
    """Sharp satellite-style picture of the area the cameras visit: Blue Marble colour,
    with coast and relief redrawn from elevation data."""
    w = max(540 / c[2] / math.cos(math.radians(c[0])) for c in cams)
    lon0 = min(c[1] - 560 / c[2] / math.cos(math.radians(c[0])) for c in cams) - 1
    lon1 = max(c[1] + 560 / c[2] / math.cos(math.radians(c[0])) for c in cams) + 1
    lat0 = max(min(c[0] - 960 / c[2] for c in cams) - 1, -80)
    lat1 = min(max(c[0] + 1020 / c[2] for c in cams) + 1, 80)
    for z in range(9, 1, -1):
        n = 2 ** z
        x0, x1 = math.floor((lon0 + 180) / 360 * n), math.floor((lon1 + 180) / 360 * n)
        y0 = max(math.floor((1 - merc(lat1) / math.pi) / 2 * n), 0)
        y1 = min(math.floor((1 - merc(lat0) / math.pi) / 2 * n), n - 1)
        enough = 2 ** (z - 1) * 256 / 360 >= max(c[2] for c in cams) * k
        if (x1 - x0 + 1) * (y1 - y0 + 1) <= 420 and not enough:
            break
    CACHE.joinpath("terrain").mkdir(parents=True, exist_ok=True)
    ids = [(z, x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    print(f"terrain: {len(ids)} tiles at level {z}")
    with ThreadPoolExecutor(16) as ex:
        tiles = list(ex.map(lambda a: tile(*a), ids))
    nx = x1 - x0 + 1
    elev = np.vstack([np.hstack(tiles[r * nx:(r + 1) * nx]) for r in range(y1 - y0 + 1)])
    H, W = elev.shape

    lon = (x0 + (np.arange(W) + 0.5) / 256) / n * 360 - 180
    my = math.pi * (1 - 2 * (y0 + (np.arange(H) + 0.5) / 256) / n)
    lat = np.degrees(2 * np.arctan(np.exp(my)) - np.pi / 2)

    # Colour, worked out coarsely (it holds no finer detail) with land and sea kept apart.
    q = 4
    sm = lambda a: cv2.resize(a, (W // q, H // q), interpolation=cv2.INTER_AREA)
    mx, myy = np.meshgrid((lon[q // 2::q][:W // q] + 180) / 360 * world.shape[1] - .5,
                          (90 - lat[q // 2::q][:H // q]) / 180 * world.shape[0] - .5)
    col = cv2.remap(world, (mx % world.shape[1]).astype(np.float32), myy.astype(np.float32),
                    cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    blue = (col[:, :, 2] > col[:, :, 0] * 1.15).astype(np.float32)
    px = 256 * n / 360 / 15 / q  # one Blue Marble pixel, in coarse pixels
    near_water = cv2.dilate(blue, np.ones((int(px * 3) | 1,) * 2))
    sea = (elev <= 0) & (cv2.resize(near_water, (W, H)) > 0.3)
    sea_f = cv2.GaussianBlur(sea.astype(np.float32), (0, 0), 0.8)
    sea_q = sm(sea.astype(np.float32))

    def layer(weight):
        a = cv2.GaussianBlur(col * weight[..., None], (0, 0), px * 0.45)
        b = cv2.GaussianBlur(weight, (0, 0), px * 0.45)
        for r in (px * 2, px * 8, px * 40):  # fill past the coast from further and further away
            wa, wb = (cv2.GaussianBlur(v, (0, 0), r) for v in (col * weight[..., None], weight))
            f = np.clip(b * 4, 0, 1)
            a, b = a * f[..., None] + wa * (1 - f)[..., None], b * f + wb * (1 - f)
        return cv2.resize(a / np.maximum(b, 1e-4)[..., None], (W, H), interpolation=cv2.INTER_CUBIC)

    inner = lambda m: cv2.erode(m.astype(np.float32), np.ones((int(px * 1.5) | 1,) * 2))
    land_c = layer(inner((sea_q < 0.02) & (blue < 0.5)))
    sea_c = layer(inner((sea_q > 0.98) & (blue > 0.5)))

    ground = 40075000 / (256 * n) * np.cos(np.radians(lat))[:, None]
    def shade(e, gain):
        gx = cv2.Sobel(e, cv2.CV_32F, 1, 0, scale=1 / 8) / ground * gain
        gy = cv2.Sobel(e, cv2.CV_32F, 0, 1, scale=1 / 8) / ground * gain
        return (1 + gx * 0.75 + gy * 0.75) / np.sqrt(1 + gx * gx + gy * gy)  # light from the north-west
    hl = shade(cv2.GaussianBlur(np.maximum(elev, 0), (0, 0), 0.7), 7)
    hs = shade(cv2.GaussianBlur(np.minimum(elev, 0), (0, 0), 2.5), 3)
    land_c *= np.clip(0.25 + 0.75 * hl, 0.35, 1.6)[..., None]
    sea_c *= np.clip(0.4 + 0.6 * hs, 0.5, 1.5)[..., None]
    shelf = np.exp(np.minimum(elev, 0) / 130)[..., None]
    sea_c = sea_c * (1 - 0.6 * shelf) + np.array([20, 84, 158], np.float32) * 0.6 * shelf
    img = land_c * (1 - sea_f[..., None]) + sea_c * sea_f[..., None]
    alpha = np.ones((H, W), np.float32)
    m = int(min(H, W) * 0.04)
    ramp = np.clip(np.minimum(np.arange(W), np.arange(W)[::-1]) / m, 0, 1)
    rampy = np.clip(np.minimum(np.arange(H), np.arange(H)[::-1]) / m, 0, 1)
    alpha = np.minimum(ramp[None], rampy[:, None]).astype(np.float32)
    img = np.dstack([np.clip(img, 0, 255), alpha * 255]).astype(np.uint8)
    return img, (z, x0, y0)


def earth(cam, k):
    lat0, lon0, s = cam
    w, h = int(1080 * k), int(1920 * k)
    R, f = math.degrees(s * k), math.radians(lat0)
    globe = R < 1500 * k
    q = 1 if globe else 8  # far in, the projection is smooth enough to work out coarsely
    gx = (np.arange(0, w + q, q) - 540 * k) / R
    gy = (990 * k - np.arange(0, h + q, q)) / R
    x, y = np.meshgrid(gx, gy)
    r2 = x * x + y * y
    zz = np.sqrt(np.clip(1 - r2, 0, 1))
    lat = np.arcsin(np.clip(zz * math.sin(f) + y * math.cos(f), -1, 1))
    lon = np.degrees(np.arctan2(x, zz * math.cos(f) - y * math.sin(f)))  # from lon0, no wrap

    def full(a):
        a = a.astype(np.float32)
        if q == 1:
            return a[:h, :w]
        yy, xx = np.meshgrid(np.arange(h, dtype=np.float32) / q, np.arange(w, dtype=np.float32) / q, indexing="ij")
        return cv2.remap(a, xx, yy, cv2.INTER_LINEAR)

    world, (reg, (z, tx, ty)) = G["world"], G["region"]
    near = np.clip((s - 18) / 22, 0, 1)
    H, W = world.shape[:2]
    out = cv2.remap(world, full((lon + lon0 + 180) / 360 * W - .5) % W, full((90 - np.degrees(lat)) / 180 * H - .5),
                    cv2.INTER_LINEAR if globe else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    if near > 0:
        n = 256 * 2 ** z
        level = max(0, int(math.log2(max(n / 360 / (s * k), 1)) + 0.4))  # avoid shimmer when far out
        lv = G["pyr"][min(level, len(G["pyr"]) - 1)]
        d = 2 ** min(level, len(G["pyr"]) - 1)
        rx = full(((lon + lon0 + 180) / 360 * n - tx * 256) / d - .5)
        ry = full(((1 - merc(np.degrees(np.clip(lat, -1.48, 1.48))) / math.pi) / 2 * n - ty * 256) / d - .5)
        r = cv2.remap(lv, rx, ry, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT).astype(np.float32)
        a = r[:, :, 3:] / 255 * near
        out = out * (1 - a) + r[:, :, :3] * a
    if globe:
        d = (np.sqrt(r2) * R)[:h, :w]
        a = np.clip(R - d + 0.5, 0, 1)[..., None]
        glow = np.exp(-np.clip(d - R, 0, None) / (22 * k))[..., None] * 0.35
        out = out * a + (np.array(BG) + np.array([70, 130, 220]) * glow) * (1 - a)
    return np.clip(out, 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- drawing

@lru_cache(None)
def font(px):
    return ImageFont.truetype(str(HERE / "fonts/DejaVuSans-Bold.ttf"), max(int(px), 1))


@lru_cache(None)
def icon(name, px, color):
    big = 4
    im = Image.new("RGBA", (px * big, px * big))
    d = ImageDraw.Draw(im)
    d.ellipse((0, 0, px * big - 1, px * big - 1), fill=color)
    b = int(px * big * 0.055)
    d.ellipse((b, b, px * big - 1 - b, px * big - 1 - b), fill="white")
    g = Image.open(HERE / "icons" / f"{name}.png").convert("RGBA")
    f = px * big * 0.66 / max(g.size)
    g = g.resize((round(g.width * f), round(g.height * f)), Image.LANCZOS)
    im.alpha_composite(g, ((im.width - g.width) // 2, (im.height - g.height) // 2))
    return im.resize((px, px), Image.LANCZOS)


@lru_cache(None)
def pill(text, size, border):
    f, ss = font(size * 2), 2
    w, h = int(f.getlength(text) + size * 2.1), int(size * 1.62 * ss)
    im = Image.new("RGBA", (w, h))
    ImageDraw.Draw(im).rounded_rectangle((0, 0, w - 1, h - 1), h // 2, fill=DARK, outline=border, width=max(int(size * .2), 2))
    ImageDraw.Draw(im).text((w / 2, h / 2), text, font=f, fill="white", anchor="mm")
    return im.resize((w // ss, h // ss), Image.LANCZOS)


def fade(im, a):
    if a >= 1:
        return im
    im = im.copy()
    im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
    return im


def paste(base, im, x, y, a=1.0):
    if a > 0:
        base.alpha_composite(fade(im, a), (0, 0)) if im.size == base.size else base.paste(
            fade(im, a), (int(round(x)), int(round(y))), fade(im, a))


def place_labels(names, pos, cam, size, first=None, tight=False):
    """Pick a side for each label so that labels do not cover each other. Offsets at 1080 wide."""
    pts = np.array([pos[n] for n in names], float)
    xs, ys, _ = project(pts, cam, 1)
    boxes, out = [], {}
    dots = [(x - 9, y - 9, x + 9, y + 9) for x, y in zip(xs, ys)]
    hit = lambda a, b: max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
    order = sorted(range(len(names)), key=lambda i: (names[i] != first, ys[i]))
    for i in order:
        w, h = pill(names[i], size, "white").size
        best = None
        for ring in range(1, 9 if tight else 5):
            g = 14 + (ring - 1) * h * 0.75 if tight else 40 + (ring - 1) * h * 0.7
            for dx, dy in ((-w / 2, -h - g), (-w / 2, g), (g, -h / 2), (-w - g, -h / 2),
                           (g * .7, -h - g * .7), (g * .7, g * .7), (-w - g * .7, -h - g * .7), (-w - g * .7, g * .7)):
                b = (xs[i] + dx, ys[i] + dy, xs[i] + dx + w, ys[i] + dy + h)
                cost = sum(hit(b, o) for o in boxes) * 10 + sum(hit(b, o) for o in dots) * 3 + g * 12
                cost += 1e6 * (b[0] < 12 or b[2] > 1068 or b[1] < 325 or b[3] > 1665)
                if best is None or cost < best[0]:
                    best = (cost, dx, dy, b)
        boxes.append(best[3])
        out[names[i]] = (best[1], best[2], w, h)
    return out


def shadow_text(im, xy, text, size, k, fill="white", a=1.0, box=None):
    lay = Image.new("RGBA", im.size)
    d, f = ImageDraw.Draw(lay), font(size * k)
    if box:
        l, t, r, b = d.multiline_textbbox(xy, text, font=f, anchor="mm", align="center")
        p = size * k * 0.35
        d.rectangle((l - p, t - p, r + p, b + p), fill=box)
    d.multiline_text(xy, text, font=f, fill=fill, anchor="mm", align="center", spacing=size * k * .35,
                     stroke_width=0 if box else max(int(size * k * .05), 1), stroke_fill=(20, 20, 20))
    im.alpha_composite(fade(lay, a))


def fit_size(text, size, width):
    return min(size, size * width / max(font(size).getlength(line) for line in text.split("\n")))


def cards(im, k, head, sub, color, nums, a):
    lay = Image.new("RGBA", im.size)
    d = ImageDraw.Draw(lay)
    if head:
        d.rounded_rectangle([v * k for v in (60, 100, 1020, 310)], 30 * k, fill=DARK)
        d.text((540 * k, 160 * k), head, font=font(fit_size(head, 48, 880) * k), fill="white", anchor="mm")
        d.text((540 * k, 250 * k), sub, font=font(fit_size(sub, 44, 880) * k), fill=color, anchor="mm")
    d.rounded_rectangle([v * k for v in (60, 1680, 1020, 1840)], 30 * k, fill=DARK)
    for x, v, l in zip((220, 500, 830), nums, ("TRIPS", "PLACES", "KM")):
        d.text((x * k, 1740 * k), f"{v:,}", font=font(56 * k), fill="white", anchor="mm")
        d.text((x * k, 1805 * k), l, font=font(23 * k), fill=(165, 165, 172), anchor="mm")
    im.alpha_composite(fade(lay, a))


def route(img, pts, cam, k, color, width, upto=1.0):
    n = max(int(math.ceil((len(pts) - 1) * upto)) + 1, 2)
    p = pts[:n].copy()
    if upto < 1:
        g = (len(pts) - 1) * upto
        i = min(int(g), len(pts) - 2)
        p = np.vstack([pts[:i + 1], pts[i] + (pts[i + 1] - pts[i]) * (g - i)])
    x, y, z = project(p, cam, k)
    if (z < 0.05).any():
        return x[-1], y[-1]
    q = np.round(np.stack([x, y], 1) * 16).astype(np.int32)
    cv2.polylines(img, [q], False, (15, 15, 15), int((width + 3) * k), cv2.LINE_AA, 4)
    cv2.polylines(img, [q], False, color, max(int(width * k), 1), cv2.LINE_AA, 4)
    return x[-1], y[-1]


# ---------------------------------------------------------------- timing and frames

G = {}


def plan(cfg):
    """Lay the scenes out on the clock. Each is (name, start, end, data)."""
    trips, sc, t = cfg["trips"], [], 0.0
    def add(name, dur, data=None):
        nonlocal t
        sc.append((name, t, t + dur, data))
        t += dur
    add("hook", cfg.get("hook_seconds", 3.6))
    add("zoom", 2.2)
    want = [0.55 + 0.45 * min(len(x["legs"]), 5) for x in trips]
    target = cfg.get("trips_seconds", min(24, 2.0 * len(trips)))
    for i, w in enumerate(want):
        add("trip", max(w * target / sum(want), 0.7), i)
    add("final", 3.6)
    add("outro", 3.0)
    return sc


def frame_at(t):
    cfg, k = G["cfg"], G["k"]
    name, a, b, i = next((s for s in G["plan"] if s[1] <= t < s[2]), G["plan"][-1])
    u, dt = (t - a) / (b - a), t - a
    trips, cams = cfg["trips"], G["cams"]
    all_n = (len(trips), cfg["nplaces"], round(cfg["km"]))
    text = cfg.get("text", {})

    if name in ("hook", "zoom"):
        spin = G["globe"]
        if name == "hook":
            clip = G["clips"].get("hook")
            if clip:
                img = clip_frame(clip, dt, k)
            else:
                img = earth((spin[0], spin[1] - 25 * (1 - u), spin[2]), k)
            ha = 1.0
        else:
            img, ha = earth(zoom_in(spin, cams[0], ease(u)), k), 1 - dt / 0.35
        im = Image.fromarray(img).convert("RGBA")
        if ha > 0:
            y = 440 if G["clips"].get("hook") else 330
            h = text.get("hook", "I thought I barely\ntravelled this year")
            shadow_text(im, (540 * k, y * k), h, fit_size(h, 62, 940), k, a=min(ha, dt / 0.25 + (name == "zoom")))
            if name == "zoom" or dt > 1.3:
                s = text.get("hook2", "so I mapped every km")
                shadow_text(im, (540 * k, (y + 175) * k), s, fit_size(s, 40, 900), k, "#ffe02e",
                            min(ha, 1 if name == "zoom" else (dt - 1.3) / 0.25), DARK)
        return im

    if name == "trip":
        tr = trips[i]
        move = 0.0 if i == 0 else min(0.55, (b - a) * 0.3)
        cam = mix(cams[i - 1], cams[i], ease(dt / move)) if move and dt < move else cams[i]
        hold = min(0.25, (b - a) * 0.12)
        g = min(max((dt - move) / (b - a - move - hold), 0), 1)
        g = g * g * (3 - 2 * g)
        img = earth(cam, k)
        for old in trips[:i]:
            for c in old["curves"]:
                route(img, c, cam, k, tuple(int(v * .88) for v in old["color"]), 5)
        # Legs share the time by the square root of their length, so that short hops stay visible.
        w = np.sqrt(np.maximum(tr["legs"], 1))
        e = np.concatenate([[0], np.cumsum(w) / w.sum()])
        leg = min(int(np.searchsorted(e, g, "right")) - 1, len(w) - 1)
        part = (g - e[leg]) / (e[leg + 1] - e[leg])
        for j in range(leg + 1):
            x, y = route(img, tr["curves"][j], cam, k, tr["color"], 7, part if j == leg else 1)
        km = sum(tr["legs"][:leg]) + tr["legs"][leg] * part
        reached = tr["stops"][:leg + 1 + (part >= 1)]
        im = Image.fromarray(img).convert("RGBA")
        show = min(dt / 0.2, 1) if i == 0 else 1
        labels(im, reached, cam, G["labels"][i], 28, k, tr["stops"][0], show)
        s = int(76 * k)
        paste(im, icon(tr["by"][leg], s, tr["color"]), x - s / 2, y - s / 2, show)
        by = " + ".join(dict.fromkeys(m.upper() for m in tr["by"]))
        cards(im, k, tr["date"], f"+{round(km):,} km · {by}", tr["color"],
              (i + 1, len(tr["seen0"] | set(reached)), round(tr["km0"] + km)), show)
        return im

    if name == "final":
        cam = mix(cams[-2], cams[-1], ease(dt / 1.0))
        im = final_map(cam, k)
        a2 = min(max((dt - 0.95) / 0.3, 0), 1)
        if a2:
            labels(im, list(G["labels"][-1]), cam, G["labels"][-1], G["final_size"], k, None, a2)
            title = pill(text.get("title", "MY YEAR"), int(74 * k), "#ffe02e")
            paste(im, title, 540 * k - title.width / 2, 205 * k - title.height / 2, a2)
        cards(im, k, None, None, None, all_n, 1)
        return im

    clip = G["clips"].get("outro")
    if clip:
        im = Image.fromarray(clip_frame(clip, dt, k)).convert("RGBA")
    else:
        im = final_map(cams[-1], k)
        d = min(dt / 0.4, 1)
        im = Image.fromarray(cv2.GaussianBlur(np.asarray(im)[:, :, :3], (0, 0), max(9 * k * d, .1))).convert("RGBA")
        im.alpha_composite(Image.new("RGBA", im.size, (10, 10, 14, int(135 * d))))
    big = f"{cfg['nplaces']} places\n{round(cfg['km']):,} km"
    shadow_text(im, (540 * k, 860 * k if not clip else 480 * k), big, 84, k, a=min(dt / 0.3, 1))
    if dt > 0.8:
        s = text.get("outro", "so much for “barely”")
        shadow_text(im, (540 * k, (1080 if not clip else 700) * k), s, fit_size(s, 46, 920), k, a=min((dt - .8) / .3, 1))
    return im


def final_map(cam, k):
    img = earth(cam, k)
    for tr in G["cfg"]["trips"]:
        for c in tr["curves"]:
            route(img, c, cam, k, tr["color"], 5)
    return Image.fromarray(img).convert("RGBA")


def labels(im, names, cam, where, size, k, home, a):
    names = list(dict.fromkeys(names))
    pts = np.array([G["cfg"]["pos"][n] for n in names], float)
    xs, ys, _ = project(pts, cam, k)
    lay = Image.new("RGBA", im.size)
    d = ImageDraw.Draw(lay)
    r = 9 * k
    for n, x, y in zip(names, xs, ys):
        dx, dy, w, h = where[n]
        cx, cy = min(max(0, dx), dx + w), min(max(0, dy), dy + h)
        if math.hypot(cx, cy) > 45:
            d.line((x, y, x + cx * k, y + cy * k), fill="white", width=max(int(2 * k), 1))
        d.ellipse((x - r, y - r, x + r, y + r), fill="#2ecc71" if n == home else "white")
    for n, x, y in zip(names, xs, ys):
        dx, dy, _, _ = where[n]
        p = pill(n, int(size * k), "#2ecc71" if n == home else "white")
        lay.paste(p, (int(x + dx * k), int(y + dy * k)), p)
    im.alpha_composite(fade(lay, a))


# ---------------------------------------------------------------- clips and output

def cut_clip(spec, seconds, name, k, base):
    """Cut {"file": ..., "start": s} to stills that fill the frame."""
    spec = {"file": spec} if isinstance(spec, str) else spec
    src = (base / spec["file"]).resolve()
    if not src.exists():
        die(f"clip not found: {src}")
    d = CACHE / f"clip_{name}"
    d.mkdir(parents=True, exist_ok=True)
    for f in d.glob("*.jpg"):
        f.unlink()
    w, h = int(1080 * k), int(1920 * k)
    subprocess.run(["ffmpeg", "-v", "error", "-ss", str(spec.get("start", 0)), "-t", str(seconds + .1), "-i", str(src),
                    "-vf", f"fps={FPS},scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}",
                    "-q:v", "2", str(d / "%05d.jpg")], check=True)
    out = sorted(d.glob("*.jpg"))
    return out or die(f"no video at {spec.get('start', 0)} s in {src}")


def clip_frame(fs, dt, k):
    return cv2.imread(str(fs[min(int(dt * FPS + 1e-6), len(fs) - 1)]))[:, :, ::-1].copy()


def raw(n):
    return np.asarray(frame_at(n / FPS).convert("RGB")).tobytes()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("trips")
    ap.add_argument("--size", choices=("1080", "4k"), default="1080")
    ap.add_argument("--still", help="seconds, comma separated: write PNGs instead of the video")
    ap.add_argument("--out")
    ap.add_argument("--jobs", type=int, default=4)
    o = ap.parse_args()
    cv2.setNumThreads(4)
    k = 2 if o.size == "4k" else 1
    path = Path(o.trips).resolve()
    print("places:")
    cfg = load(path)
    cams = [fit(t["pts"]) for t in cfg["trips"]]
    cams.append(fit(np.concatenate([t["pts"] for t in cfg["trips"]]), 420, 1590, 150))
    world = blue_marble()
    reg = region(cams, k, world)
    pyr = [reg[0]]
    while min(pyr[-1].shape[:2]) > 400:
        pyr.append(cv2.resize(pyr[-1], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
    names = list(cfg["pos"])
    size = 28 if len(names) <= 14 else 24 if len(names) <= 24 else 20
    labs = [place_labels(list(dict.fromkeys(t["stops"])), cfg["pos"], c, 28, t["stops"][0]) for t, c in zip(cfg["trips"], cams)]
    labs.append(place_labels(names, cfg["pos"], cams[-1], size, tight=True))
    sc = plan(cfg)
    G.update(cfg=cfg, k=k, cams=cams, world=world, region=reg, pyr=pyr, labels=labs, final_size=size, plan=sc,
             globe=(cams[0][0] * .5, cams[0][1] - 40, GLOBE_SCALE), clips={})
    for n in ("hook", "outro"):
        if cfg.get(f"{n}_clip"):
            _, a, b, _ = next(s for s in sc if s[0] == n)
            G["clips"][n] = cut_clip(cfg[f"{n}_clip"], b - a, n, k, path.parent)
    total = round(sc[-1][2] * FPS)
    print(f"{len(cfg['trips'])} trips, {cfg['nplaces']} places, {cfg['km']:,.0f} km, {total / FPS:.1f} s")
    outdir = HERE / "out"
    outdir.mkdir(exist_ok=True)
    if o.still:
        for t in o.still.split(","):
            p = outdir / f"{path.stem}_{float(t):05.1f}.png"
            frame_at(float(t)).convert("RGB").save(p)
        return
    out = Path(o.out) if o.out else outdir / f"{path.stem}_{o.size}.mp4"
    music = cfg.get("music")
    audio = ["-i", str(path.parent / music)] if music else ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
    end = total / FPS
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{1080 * k}x{1920 * k}",
                           "-r", str(FPS), "-i", "-", *audio, "-t", f"{end:.3f}",
                           "-af", f"apad,afade=t=out:st={end - 1.2:.2f}:d=1.2",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709",
                           "-color_primaries", "bt709", "-color_trc", "bt709",
                           "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)], stdin=subprocess.PIPE)
    cv2.setNumThreads(1)
    with get_context("fork").Pool(o.jobs) as pool:  # the maps are shared, not copied
        for n, b in enumerate(pool.imap(raw, range(total))):
            ff.stdin.write(b)
            if n % 150 == 0:
                print(f"  {n}/{total}", flush=True)
    ff.stdin.close()
    if ff.wait():
        die("ffmpeg failed")
    print(out)


if __name__ == "__main__":
    main()
