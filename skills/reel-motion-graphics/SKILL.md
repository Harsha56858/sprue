---
name: reel-motion-graphics
description: Plan, build and check motion graphics for reels, explainers and product promos, with or without footage of a speaker. Use for any reel, animated text, launch video, product tour, explainer or year-in-review request.
---

# Reel motion graphics

Every video is one HTML page with a `draw(t)` function, rendered frame by frame. Needs Python 3, `ffmpeg`, Google Chrome, and `pip install playwright opencv-python numpy`.

## Work in this order

1. **Read the material.** Watch every clip by extracting frames, and transcribe speech with word timings. For a product, look at each real screenshot. Ask for real numbers and never invent them.
2. **Write the beat list.** One line per moment: start time, words on screen, the graphic, the movement. Give each spoken idea the graphic that shows it: a number counts up, a list ticks off, a comparison splits the screen.
3. **Pick one look** from `styles.md` and keep it for the whole video. The user's own reference always wins.
4. **Build `scene.html`.** Define `window.draw = t => {...}` with `t` in seconds. It must give the same picture for the same `t`: no timers, no CSS animation, no unseeded randomness. It may return a promise.
5. **Check stills** before rendering: `python scripts/render.py scene.html --stills 0.5,2,4.2 --size 1080x1920`. Look at the middle of each transition too, where two scenes can overlap.
6. **Render:** `python scripts/render.py scene.html out.mp4 --seconds 30 --size 1080x1920 --fps 30 --audio mix.wav`
7. **Check what the app will cover:** `python scripts/reels_safe.py out.mp4 safe.jpg`. Keep words out of the top 10%, bottom 20% and right 15% of a vertical video.

## Footage of a speaker

- Put the clip in the page as numbered JPEG frames and draw the frame for `t`. Do not play a `<video>`: it will not line up.
- Words behind the head need a cutout of the person. Use a segmentation model such as MediaPipe Selfie Segmentation, save one mask per frame, then draw background, words, person.
- Never cover the face or the captions. Start each graphic on the exact word it belongs to.

## Movement

- Things arrive in 0.25 to 0.6 seconds with a strong ease-out, and leave faster than they arrive.
- Let something overshoot only when it should feel physical, such as a card, a coin or a sticker.
- Stagger groups by 40 to 80 ms. Hold any line for at least 0.7 seconds once it is fully in.
- Use one kind of transition for section changes, and plain cuts for everything else.

## Sound

Place each effect on the frame where its graphic lands, well under the voice. Keep music quiet below speech. Finish at -14 LUFS with true peak under -1 dB: `ffmpeg -i in.wav -af loudnorm=I=-14:TP=-1:LRA=11 out.wav`.

## Before you hand it over

Check the length, extract a frame from every scene of the final file, and listen for clipped words. Tell the user what you did not check.
