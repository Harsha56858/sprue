# Sprue

Open `index.html`, or run `npm start` and go to http://127.0.0.1:4321/. It is a static site, so any host works.

## Add your videos

1. Put the file in `videos/skills/` or `videos/animations/`.
   - To attach it to an existing item, name it after that item's `id`, for example `videos/skills/reelfx-orbit.mp4`. The ids are in `data/skills.json` and `data/animations.json`.
   - Any other name makes a new card. `neon-city.mp4` becomes "Neon city".
2. Optional: add a cover picture with the same name (`neon-city.jpg`) and a prompt for a new card (`neon-city.txt`).
3. Run `npm run build`.

## Add a template

Save it as `templates/my-template.html` with one `<style>` and one `<script>`, add an entry to `data/templates.json`, run `python tools/posters.py my-template`, then `npm run build`. The build makes the HTML, CSS, JavaScript and React versions and the project zip for you.

## Add a skill or repo

The Claude skills page (`skills.html`) reads `data/repos.json`. Add an entry with the maker, licence and GitHub repo, then run `npm run build`.

## Add a free tool

The Free tools page (`tools.html`) reads `data/tools.json`: name, link, what it does, price, and optional extra search words. Colours and pictures for each job are in `jobs.js`, in the same order. Then run `npm run build`.

## Phone styles

`phone.css` loads only on screens up to 760px wide. Everything else is in `site.css`.

## Publish

Upload `index.html`, `video.html`, `skills.html`, `tools.html` and everything else except `node_modules`, `src`, `data`, `tools`, `package.json`, `package-lock.json` and `build.mjs`.
