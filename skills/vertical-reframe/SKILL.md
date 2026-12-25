---
name: vertical-reframe
description: Turn a landscape video into a 1080x1920 vertical video for Reels, Shorts or TikTok with ffmpeg, by cropping or by floating it on a blurred backdrop. Use when the user asks to make a video vertical, reframe it, or resize it to 9:16.
---

# Vertical reframe

Needs `ffmpeg`. Extract one frame every few seconds first and look at where the subject is.

## Subject stays in one area: crop

`X` is the subject's horizontal centre, from 0 (left) to 1 (right).

```bash
ffmpeg -i INPUT.mp4 -vf "crop=ih*9/16:ih:min(max(iw*X-ow/2\,0)\,iw-ow):0,scale=1080:1920:flags=lanczos,setsar=1" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart OUTPUT.mp4
```

## Subject moves, or the frame holds text: blurred backdrop

```bash
ffmpeg -i INPUT.mp4 -filter_complex "[0:v]split[a][b];[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,gblur=sigma=14,eq=brightness=-0.12,scale=1080:1920[bg];[b]scale=1080:-2:flags=lanczos[fg];[bg][fg]overlay=0:(H-h)/2,setsar=1[v]" -map "[v]" -map "0:a?" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart OUTPUT.mp4
```

Keep titles out of the top 250 px and bottom 340 px: app controls cover them. Finish by extracting three frames and checking that no face or word is cut.
