# Portfolio Website

A modern, animated single-page portfolio built with plain HTML, CSS, and vanilla JavaScript — no build step, no dependencies.

## Run locally

```bash
cd ~/work/portfolio-website
python3 -m http.server 5173
```

Then open http://localhost:5173

## Structure

```
portfolio-website/
├── index.html     # markup and content
├── css/styles.css # all styling + animations
├── js/main.js     # cursor, scroll, reveal, tilt, counters
└── assets/        # add images / media here
```

## Sections

1. **Hero** — animated gradient blobs, kinetic marquee, sliding type-reveal
2. **About** — copy + portrait card with animated count-up stats
3. **Work** — 3D-tilt project tiles with morphing accent shapes
4. **Services** — hover-expanding list
5. **Contact** — gradient mail link + social block

## Tweaking

- Change the name "YJ / Yathartha Joshi" in `index.html`
- Swap colors in `css/styles.css` under `:root`
- Replace the `.about-photo` gradient with a real image: set `background-image: url('../assets/me.jpg')`
- Edit work items in the `.work-grid` block
