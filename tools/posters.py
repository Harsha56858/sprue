"""Take a still of every template for the gallery. Usage: python tools/posters.py [slug ...]"""
import asyncio, sys, pathlib, io
from playwright.async_api import async_playwright
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
want = sys.argv[1:] or [p.stem for p in (root / "templates").glob("*.html")]
WAIT = {"lens-apart": 3000, "clay-wheel": 10900, "opera-chess": 4300, "load-the-bar": 4600, "revolving-door": 4100, "juice-tide": 3450, "full-look-shop": 5600, "daylight-chair": 1800, "house-studio": 2400, "planet-travel": 1400, "zip-outerwear": 2100, "bead-bar": 4300, "fish-analytics": 3400, "scoop-gelato": 4200, "crowd-festival": 2500, "letter-pit": 3500, "split-flap": 6500, "particle-words": 3800, "ink-fluid": 3500, "porthole-scroll": 2600}
async def shot(b, slug, w, h, mobile):
    p = await b.new_page(viewport={"width": w, "height": h}); errs = []
    p.on("pageerror", lambda e: errs.append(str(e)))
    p.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    await p.goto((root / "templates" / f"{slug}.html").as_uri() + "#demo"); await p.wait_for_timeout(WAIT.get(slug, 2200))
    fps = await p.evaluate("new Promise(r=>{let n=0,s=performance.now();(function f(){n++;performance.now()-s>1000?r(n):requestAnimationFrame(f)})()})")
    over = await p.evaluate("document.documentElement.scrollWidth-innerWidth")
    im = Image.open(io.BytesIO(await p.screenshot())).convert("RGB")
    if mobile: im.save(pathlib.Path(mobile) / f"{slug}.png")
    else: im.resize((960, 600), Image.LANCZOS).save(root / "assets/posters" / f"{slug}.webp", quality=84)
    print(f"{slug:16} {w}px fps={fps} overflow={over} errors={errs}"); await p.close()
async def main():
    import tempfile; out = pathlib.Path(tempfile.gettempdir()) / "phone-shots"; out.mkdir(exist_ok=True)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome", args=["--use-angle=d3d11", "--enable-gpu"])
        jobs = [(s, *v) for s in want for v in ((1280, 800, None), (390, 720, str(out)))]
        sem = asyncio.Semaphore(4)
        async def go(j):
            async with sem: await shot(b, *j)
        await asyncio.gather(*map(go, jobs)); await b.close()
asyncio.run(main())
