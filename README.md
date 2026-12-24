# Rottweiler Brew and Pub website

Brand site for Rottweiler Brew and Pub, built with [Astro](https://astro.build). It builds to plain static HTML, so it runs on GitHub Pages with no server.

## Run it locally

```
npm install
npm run dev
```

Open http://localhost:4321.

## Edit the beers

All beer copy and specs live in `src/data/beers.json`: name, style, ABV, Plato, BU, EBC, glass colour, tasting notes and the dog character. Contact details and the company line live in `src/data/site.js`. Change them there and every section updates.

## Where things are

- `src/pages/index.astro` puts the page together, one component per section
- `src/components/` holds the sections (hero, story, pack, taste map, trade, footer, age gate)
- `src/styles/global.css` holds the colour, type and layout tokens
- `src/scripts/site.js` runs the age gate, copy buttons, menu and scroll effects
- `public/img/` holds the dog photos, `public/fonts/` the Neue June brand font

## Host it on GitHub Pages

1. Create a repository on GitHub and push this folder to its `main` branch.
2. In the repository, open Settings > Pages. Set Source to "GitHub Actions".
3. Every push to `main` now builds and publishes the site through `.github/workflows/deploy.yml`.

The site appears at `https://<your-account>.github.io/<repository-name>/`. The workflow sets the base path for that address on its own.

For a custom domain such as rottweilerbrewandpub.com, add the domain under Settings > Pages. Then remove the `BASE_PATH` line from the workflow so the site builds at the root.

## Versions and rollback

Every live version has a release tag named by date, such as `v2026.12.01` (a second release that day becomes `v2026.12.01.2`). The deploy workflow adds the tag after each successful push to `main`.

- See the versions: `git tag` locally, or the Tags list on GitHub.
- Put an old version back live: on GitHub open Actions > Deploy to GitHub Pages > Run workflow, type the tag and run it. Nothing in `main` changes, so the next push to `main` publishes the newest version again.
- Undo a change for good: `git revert <commit>` and push to `main`.

## Content notes

- The Technical Manual is confidential, so the site only shows what would go on a label. Do not add recipes, suppliers or process steps.
- The dog photos were generated in Canva for this site.
- The glass shots in `public/img/glass/` are our own Blender renders. The build lives in `~/Documents/blender-lab/rottweiler-cans` (`build.py` renders, `finish.py` makes the web files).
- The standing Rottweiler badge is traced from a CC0 drawing on rawpixel. The source and the traced path are in `private/logo/`. Have a designer redraw it before it goes on packaging or into a trademark filing.
- The gallery photos in `public/img/gallery/` are CC0 (public domain, free for commercial use, no credit needed), found through Openverse: Rottweiler photos from Wikimedia Commons and rawpixel, the tap pour and glass from StockSnap, hops and tanks from Flickr. They were resized and stripped of metadata.

## Video credits and licences

The pour loops in `public/video/` are cut from Mixkit clips 8710 (home), 8692 (Strong Lager), 8707 (Dry Lager, black background extended on the left to centre the glass), 8709 (IPA), 43868 (Stout) and 52413 (Witbier, colour corrected to pale gold) (mixkit.co). Each clip page offers it free for commercial or personal use under the Mixkit Stock Video Free License. Read the full licence at mixkit.co/license before launch to confirm the credit terms. The clips were trimmed to 8 seconds, muted, lightly colour graded and re-encoded for the web. The pour loops are in colour. The Rottweiler photos carry a gold duotone tint (SVG filter `gold-tint` in `src/layouts/Base.astro`, applied in `src/styles/global.css`). Glass renders, hops, tanks and the badge stay black and white.
