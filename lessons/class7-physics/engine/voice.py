"""Narration and word timings for a lesson.
uv run --no-project --with edge-tts engine/voice.py ch3-electricity te en"""
import asyncio, json, os, ssl, subprocess, sys
import certifi, edge_tts, edge_tts.communicate
# Verify against the system store plus certifi, so it also works behind a trusted proxy.
ctx = ssl.create_default_context(); ctx.load_verify_locations(certifi.where()); edge_tts.communicate.SSL_CTX = ctx
VOICE = {"te": "te-IN-ShrutiNeural", "en": "en-IN-NeerjaExpressiveNeural"}
LEAD, GAP, OUT, SR = .9, .45, .7, 24000
lesson, langs = sys.argv[1], sys.argv[2:]
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", lesson)); os.makedirs("build/v", exist_ok=True)
S = json.load(open("script.json")); VERT = S.get("format") == "vertical"
if VERT: LEAD, GAP, OUT = .35, .25, .4
sem = asyncio.Semaphore(6)
async def one(lang, sid, i, text):
    f = f"build/v/{lang}_{sid}_{i}"
    if os.path.exists(f + ".json"):
        c = json.load(open(f + ".json"))
        if c["text"] == text: return f, c["words"]
    async with sem:
        words = []
        with open(f + ".mp3", "wb") as o:
            async for c in edge_tts.Communicate(text, VOICE[lang], boundary="WordBoundary").stream():
                if c["type"] == "audio": o.write(c["data"])
                elif c["type"] == "WordBoundary": words.append([c["offset"]/1e7, (c["offset"]+c["duration"])/1e7])
    json.dump({"text": text, "words": words}, open(f + ".json", "w")); return f, words
def pcm(f, end):
    return subprocess.check_output(["ffmpeg","-v","error","-i",f+".mp3","-t",f"{end+.25:.3f}","-af",f"afade=t=out:st={end+.1:.3f}:d=0.15","-f","s16le","-ac","1","-ar",str(SR),"-"])
def captions(toks, at, limit):
    out, cur, b = [], [], 0
    for k, w in enumerate(toks):
        cur.append(w); n = len(" ".join(cur))
        rest = next((" ".join(toks[k+1:j+1]) for j in range(k+1, len(toks)) if toks[j][-1] in ".?!"), "")
        if w[-1] in ".?!" or k == len(toks)-1 or (len(rest) > 14 and (n > limit or (w[-1] == "," and n > limit*.6))):
            out.append([round(at[b], 3), " ".join(cur)]); b, cur = k+1, []
    return out
async def main():
    for lang in langs:
        flat = [(s["id"], i, x) for s in S["scenes"] for i, x in enumerate(s[lang])]
        res = dict(zip([(a, b) for a, b, _ in flat], await asyncio.gather(*[one(lang, *x) for x in flat])))
        t, scenes, caps, parts, bad = 0, [], [], [], 0
        for s in S["scenes"]:
            start = t; t += LEAD; lines = []
            for i, text in enumerate(s[lang]):
                f, words = res[s["id"], i]; toks = text.split(); end = words[-1][1]
                if len(words) != len(toks):
                    bad += 1; tot = sum(map(len, toks)); p = 0; words2 = []
                    for w in toks: words2.append([p/tot*end, 0]); p += len(w)
                    words = words2
                at = [t + w[0] for w in words]
                lines.append({"t": t, "end": t+end, "words": [[round(a, 3), w] for a, w in zip(at, toks)]})
                caps += captions(toks, at, (40 if VERT else 52) if lang == "en" else (32 if VERT else 44)); parts.append((t, pcm(f, end)))
                t += end + GAP + s.get("pause", {}).get(str(i), 0)
            t += OUT; scenes.append({"id": s["id"], "t": start, "end": t, "lines": lines, "card": s.get("card", {}).get(lang, "")})
        buf = bytearray(int((t+.5)*SR)*2)
        for a, b in parts: k = int(a*SR)*2; buf[k:k+len(b)] = b[:len(buf)-k]
        subprocess.run(["ffmpeg","-y","-v","error","-f","s16le","-ac","1","-ar",str(SR),"-i","-","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","48000",f"build/{lang}.wav"], input=bytes(buf), check=True)
        json.dump({"lang": lang, "format": S.get("format", "wide"), "title": S["title"][lang], "total": t+.5, "scenes": scenes, "caps": caps}, open(f"build/{lang}.json", "w"), ensure_ascii=False)
        print(lang, f"{t/60:.2f} min, {len(flat)} lines, {bad} with estimated word times")
asyncio.run(main())
