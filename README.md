# Jerry Zhang

[Personal homepage](https://suzhiboy.loc.cc/) for my work in embedded systems, navigation, radar and AI tools.

## Local preview

Open `index.html` directly, or run `python -m http.server 8000 --bind 127.0.0.1` in this directory. The site has no build step, external font requests or third-party runtime dependencies.

## Editing the page

- `index.html` contains the English page. Chinese copy lives alongside it in `data-zh`, `data-alt` and `data-label`.
- `site.css` defines the palette, typography, responsive layout and animation. The landscape and the signal path share a 1440 × 620 coordinate system.
- `site.js` handles language, appearance, navigation, playback and project tours. Each tour step sets a zoom level, left and top crop percentages, then labels and captions for both languages.
- Keep `CNAME` at the root for GitHub Pages.

## Assets

The terrain is a procedural illustration. The signal path is a visual simulation. It does not represent live measurements.

[Instrument Sans](https://github.com/Instrument/instrument-sans) is embedded in `assets/font.css` under the [SIL Open Font License](assets/OFL.txt). The project tours use the original screenshots below.

| Screenshot | Source | License |
| --- | --- | --- |
| SimLab | [English1600.png](https://github.com/suzhiboy/Simlab/blob/4b9a0fd15f6201c21f5b4709b749fb841d0fbe61/docs/English1600.png) | [GPL-2.0-only](assets/Simlab.LICENSE) |
| ReadmeZoom | [ai-focus-suggestions.png](https://github.com/suzhiboy/readmezoom/blob/92fc25f13138aa174aac836b287c49ef2cb7f597/docs/assets/ai-focus-suggestions.png) | [MIT](assets/readmezoom.LICENSE) |
## Liquid glass references

The local glass layer is an original static HTML/CSS/JS implementation. Its material layers were informed by [Glasmio](https://github.com/NEORUAA/Glasmio), [MeiloX](https://github.com/MeiloX/MeiloX), and [HyperPods-X](https://github.com/YeFeng233/HyperPods-X). The page uses those projects as visual references only and does not bundle their Android or Kotlin code.
