---
name: silence-cut
description: Remove dead air and long pauses from a talking-head, podcast or screen recording with ffmpeg. Use when the user asks to cut silences, tighten a clip, remove pauses or make a video faster paced.
---

# Silence cut

Needs `ffmpeg` 7 or newer and Python 3 on the PATH. `cut.py` sits beside this file.

1. Preview the cuts first and read the list of kept pieces:
   `python cut.py INPUT.mp4 OUTPUT.mp4 --dry`
2. Judge the result. A normal talking clip keeps 65 to 90% of its length.
   - Words are being lost: lower the threshold (`--db -42`) or raise `--pad 0.16`.
   - Pauses remain: raise the threshold (`--db -30`) or lower `--gap 0.3`.
3. Run it again without `--dry`.
4. Check the output: compare its length with the kept total, and extract a frame on each side of two cuts.

Never overwrite the source file. Leave a pause that lands a joke or a point: ask before cutting any gap longer than 2 seconds that follows a question.
