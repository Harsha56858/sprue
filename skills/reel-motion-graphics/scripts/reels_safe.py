"""Draw Instagram Reels' covered zones over frames of a 1080x1920 video.
With --overlay (dir of NNNNN.png RGBA graphics frames) also list when graphics sit in a covered zone."""
import argparse, glob, os, subprocess
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
a = argparse.ArgumentParser(); a.add_argument("video"); a.add_argument("out"); a.add_argument("--overlay"); a.add_argument("--fps", type=float, default=30); a.add_argument("--n", type=int, default=16); a = a.parse_args()
W, H = 1080, 1920; TOP, BOT, RIGHT = 192, 1536, 918
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video]))
def grab(t):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", a.video, "-frames:v", "1", "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
    f = np.frombuffer(r, np.uint8).reshape(H, W, 3).copy(); z = f.copy()
    z[:TOP] = z[BOT:] = (0, 0, 255); z[TOP:BOT, RIGHT:] = (0, 0, 255); f = cv2.addWeighted(f, .65, z, .35, 0)
    cv2.putText(f, f"{t:.1f}s", (30, 120), 0, 3, (0, 0, 0), 8); return cv2.resize(f, (270, 480))
with ThreadPoolExecutor(6) as ex: ims = list(ex.map(grab, [(i + .5) * dur / a.n for i in range(a.n)]))
while len(ims) % 8: ims.append(np.zeros_like(ims[0]))
cv2.imwrite(a.out, np.vstack([np.hstack(ims[i:i + 8]) for i in range(0, len(ims), 8)]))
if a.overlay:
    step = max(1, round(a.fps / 5)); fs = sorted(glob.glob(os.path.join(a.overlay, "*.png")))[::step]
    def cov(p):
        im = cv2.imread(p, cv2.IMREAD_UNCHANGED); m = np.ones((H, W), bool) if im.shape[2] == 3 else im[:, :, 3] > 128
        m[:12] = False  # progress bar
        if m.mean() > .9: return None  # full-screen scene: judge by eye
        return int(os.path.basename(p)[:-4]) / a.fps, (m[:TOP].sum(), m[BOT:].sum(), m[TOP:BOT, RIGHT:].sum())
    with ThreadPoolExecutor(6) as ex: rs = [r for r in ex.map(cov, fs) if r]
    for i, name in enumerate(("top 10%", "bottom 20%", "right 15%")):
        ts = [t for t, c in rs if c[i] > 1500]; runs = []
        for t in ts:
            if runs and t - runs[-1][1] < 2.5 * step / a.fps: runs[-1][1] = t
            else: runs.append([t, t])
        print(name + ":", ", ".join(f"{x:.1f}-{y:.1f}s" for x, y in runs) or "clear")
