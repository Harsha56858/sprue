---
name: burn-captions
description: Transcribe a video and burn readable, styled captions into it with Whisper and ffmpeg. Use when the user asks for subtitles, captions, or on-screen words for a video.
---

# Burn captions

Needs `ffmpeg` with libass, and Whisper (`pip install openai-whisper`). Everything runs on the user's computer.

1. Transcribe into short lines:
   `whisper INPUT.mp4 --model small --word_timestamps True --max_line_width 22 --max_line_count 2 --output_format srt --output_dir .`
2. Read the whole `.srt` and correct names, brands and numbers. This step matters most. Keep the timings.
3. Burn it in, running from the folder that holds the `.srt` so the filter needs no escaped path:

```bash
ffmpeg -i INPUT.mp4 -vf "subtitles=INPUT.srt:force_style='FontName=Arial,FontSize=15,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00101010,BorderStyle=1,Outline=2,Shadow=0,Alignment=2,MarginV=60'" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart OUTPUT.mp4
```

Colours are written `&HAABBGGRR`, blue before red. For vertical video use `MarginV=80` so the app's own controls do not cover the words.

4. Extract a frame in the middle of three captions and check that they are readable and do not cover a face.
