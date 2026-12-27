# Marvin Kohls

Source of my personal website: https://htbnoob.github.io/AboutMe/

Plain HTML, CSS and JavaScript. No build step, no libraries, nothing loaded from other servers.

## Publishing

*Settings > Pages > Deploy from a branch*, branch `main`, folder `/ (root)`. Every push to `main` then updates the site.

## Changing the content

| File | Content |
| --- | --- |
| `index.html` | All text and links. For a new paper or talk, copy a `<li>` block in the matching list |
| `assets/style.css` | Colours, type and layout |
| `assets/tracks.js` | Opening plot: a small simulation of velocity against momentum |
| `assets/dypeg.js` | Light curve of DY Pegasi with the 85 measured points |
| `assets/img` | Screenshots, tab icon and link preview |

To try it locally, run `python -m http.server` in this folder and open http://localhost:8000.

## Sources

Publications from [INSPIRE](https://inspirehep.net/authors/1891223), observations from the [AAVSO](https://apps.aavso.org/v2/users/mkohls/) databases, both as of 27 December 2026.

Typefaces: Archivo and STIX Two Text, both under the SIL Open Font License (see `assets/fonts`).
