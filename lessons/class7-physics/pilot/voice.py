"""Narration + word timings: uv run --no-project --with edge-tts voice.py te en"""
import asyncio, json, os, subprocess, sys
import ssl
import certifi
import edge_tts, edge_tts.communicate
# Verify against the system store plus certifi, so it also works behind a trusted proxy.
ctx = ssl.create_default_context(); ctx.load_verify_locations(certifi.where())
edge_tts.communicate.SSL_CTX = ctx
S = json.load(open("script.json")); GAP, LEAD, TAIL = .1, .3, 1.2
async def one(lang, i, text):
    f = f"build/{lang}{i}.mp3"; words = []
    with open(f, "wb") as o:
        async for c in edge_tts.Communicate(text, S[lang]["voice"], boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY")).stream():
            if c["type"] == "audio": o.write(c["data"])
            elif c["type"] == "WordBoundary": words.append([c["offset"]/1e7, c["duration"]/1e7, c["text"]])
    d = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
    return f, d, words
def chunks(text, words, start, dur):
    toks = text.split(); out = []; cur = []
    n = sum(map(len, toks)); pos = 0; at = []
    for k, w in enumerate(toks):
        at.append(words[k][0] if len(words) == len(toks) else pos/n*dur); pos += len(w)
    b = 0
    for k, w in enumerate(toks):
        cur.append(w)
        if len(cur) == 4 or w[-1] in ".?!" or (w[-1] in ",:" and len(cur) > 2) or k == len(toks)-1:
            out.append([start+at[b], " ".join(cur)]); b = k+1; cur = []
    return out
async def main():
    os.makedirs("build", exist_ok=True)
    for lang in sys.argv[1:]:
        L = S[lang]["lines"]; r = await asyncio.gather(*[one(lang, i, t) for i, t in enumerate(L)])
        t = LEAD; segs = []; caps = []
        for (f, d, w), text in zip(r, L):
            segs.append([t, d]); caps += chunks(text, w, t, d); t += d + GAP
        total = t - GAP + TAIL
        click = segs[4][0] + 1.0
        ins = sum([["-i", f] for f, _, _ in r], [])
        fl = "".join(f"[{i}]adelay={int(s*1000)}:all=1[a{i}];" for i, (s, _) in enumerate(segs))
        fl += f"sine=f=1900:d=0.03,volume=0.5,adelay={int(click*1000)}:all=1[c];" + "".join(f"[a{i}]" for i in range(len(L))) + f"[c]amix=inputs={len(L)+1}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,apad,atrim=0:{total}[o]"
        subprocess.check_call(["ffmpeg","-y","-v","error",*ins,"-filter_complex",fl,"-map","[o]","-ar","48000",f"build/{lang}.wav"])
        json.dump({"total": total, "segs": segs, "caps": caps, "click": click, **{k: S[lang][k] for k in ("title", "labels")}}, open(f"build/{lang}.json", "w"), ensure_ascii=False)
        print(lang, round(total, 1), "s; word timings matched:", [len(w) == len(x.split()) for (_, _, w), x in zip(r, L)])
asyncio.run(main())
