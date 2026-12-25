"""Remove the quiet gaps from a talking clip.
usage: python cut.py in.mp4 out.mp4 [--db -35] [--gap 0.45] [--pad 0.10] [--dry]"""
import argparse, re, subprocess, sys, tempfile, os
a = argparse.ArgumentParser(); a.add_argument("src"); a.add_argument("out")
a.add_argument("--db", type=float, default=-35); a.add_argument("--gap", type=float, default=.45)
a.add_argument("--pad", type=float, default=.10); a.add_argument("--dry", action="store_true"); a = a.parse_args()
total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.src]))
log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", a.src, "-vn", "-af", f"silencedetect=noise={a.db}dB:d={a.gap}", "-f", "null", "-"], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)] + [total]
keep, at = [], 0.0
for s, e in zip(starts, ends):
    s, e = max(0, s) + a.pad, e - a.pad
    if e - s < .05: continue
    if s - at > .08 and s > a.pad + .001: keep.append((at, s))
    at = e
if total - at > a.pad + .08: keep.append((at, total))
if not keep: sys.exit("Everything is quieter than the threshold. Try a lower --db, such as -45.")
print(f"{total:.2f}s in, {sum(e - s for s, e in keep):.2f}s kept, {len(keep)} pieces")
for s, e in keep: print(f"  {s:7.2f} to {e:7.2f}")
if a.dry: sys.exit()
g = "".join(f"[0:v]trim={s}:{e},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={max(0, e - s - .01)}:d=0.01[a{i}];" for i, (s, e) in enumerate(keep))
g += "".join(f"[v{i}][a{i}]" for i in range(len(keep))) + f"concat=n={len(keep)}:v=1:a=1[v][a]"
f = tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False); f.write(g); f.close()
r = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", a.src, "-/filter_complex", f.name, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.out])
os.unlink(f.name); sys.exit(r.returncode)
