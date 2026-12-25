"""Render an HTML page that defines window.draw(t) to video, or to a few still pictures.
python render.py scene.html out.mp4 --seconds 30 [--size 1080x1920] [--fps 30] [--audio mix.wav] [--workers 4]
python render.py scene.html --stills 0.5,2,4 [--size 1080x1920]"""
import argparse, asyncio, pathlib, subprocess, tempfile
from playwright.async_api import async_playwright
p = argparse.ArgumentParser(); p.add_argument("page"); p.add_argument("out", nargs="?"); p.add_argument("--seconds", type=float); p.add_argument("--size", default="1080x1920")
p.add_argument("--fps", type=int, default=30); p.add_argument("--audio"); p.add_argument("--stills"); p.add_argument("--workers", type=int, default=4); a = p.parse_args()
if not a.stills and not (a.out and a.seconds): p.error("give an output file and --seconds, or use --stills")
w, h = map(int, a.size.split("x")); url = pathlib.Path(a.page).resolve().as_uri()
async def run(jobs):
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome"); jobs = list(jobs); n = 1 if a.stills else a.workers
        async def work(mine):
            page = await b.new_page(viewport={"width": w, "height": h}); page.on("pageerror", lambda e: print("page error:", e))
            await page.goto(url); await page.evaluate("document.fonts.ready.then(() => 1)")
            if not await page.evaluate("typeof window.draw === 'function'"): raise SystemExit("The page must define window.draw(t).")
            for t, f in mine:
                await page.evaluate("async t => { await window.draw(t) }", t)
                await page.screenshot(path=str(f), **({} if a.stills else {"type": "jpeg", "quality": 95}))
        await asyncio.gather(*(work(jobs[i::n]) for i in range(n))); await b.close()
if a.stills:
    jobs = [(float(t), f"still-{t.strip()}.png") for t in a.stills.split(",")]; asyncio.run(run(jobs)); print("wrote", ", ".join(f for _, f in jobs))
else:
    with tempfile.TemporaryDirectory() as d:
        total = round(a.seconds * a.fps); asyncio.run(run((i / a.fps, pathlib.Path(d) / f"{i:06}.jpg") for i in range(total)))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(a.fps), "-i", f"{d}/%06d.jpg", *(["-i", a.audio] if a.audio else []), "-c:v", "libx264", "-crf", "17", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", *(["-c:a", "aac", "-b:a", "192k"] if a.audio else []), "-t", str(a.seconds), "-movflags", "+faststart", a.out], check=True)
    print("wrote", a.out)
