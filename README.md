# Marvin Kohls

Source of my personal website: https://htbnoob.github.io/AboutMe/

Plain HTML, CSS and JavaScript. No build step, no libraries, nothing loaded from other servers.

## Publishing

*Settings > Pages > Deploy from a branch*, branch `main`, folder `/ (root)`. Every push to `main` then updates the site.

## Changing the content

| File | Content |
| --- | --- |
| `index.html` | All text and links. For a new paper or talk, copy a `<li>` block in the matching list, then adjust the counts and the small bar chart (`--n` is the number of papers) |
| `assets/style.css` | Colours, type and layout |
| `assets/page.js` | Menu, publication filter, effects on scrolling |
| `assets/collision.js` | Opening animation: two silver nuclei with random nucleons and impact parameter |
| `assets/tracks.js` | Simulated velocity against momentum, with the mass under the pointer |
| `assets/transit.js` | Transits of the fifteen observed planets. Add a new observation date to `seen`, or a new planet as a line |
| `assets/wasp35.js` | Transit of WASP-35 b on 31 December 2026: 96 points, 15 minute means and the predicted curve |
| `assets/dypeg.js` | Light curve of DY Pegasi: 249 points from two evenings, folded to one cycle |
| `assets/img` | Portrait, screenshots, tab icon and link preview |

After changing a file in `assets`, raise the number in `?v=2` in `index.html`. Otherwise returning visitors see the old file for up to ten minutes.

To try it locally, run `python -m http.server` in this folder and open http://localhost:8000.

## Contact

The button at the bottom of the page opens a new issue in this repository. Issues must be switched on under *Settings > General > Features*.

## Sources

Publications from [INSPIRE](https://inspirehep.net/authors/1891223), observations from the [AAVSO](https://apps.aavso.org/v2/users/mkohls/) databases, publications as of 27 December 2026, observations as of 2 January 2027. Planet values from [ExoClock](https://www.exoclock.space/) (CC BY 4.0), Vanderburg et al. 2020 and Hartman et al. 2024.

Animations stop for visitors who have asked their system for reduced motion.

Typefaces: Archivo and STIX Two Text, both under the SIL Open Font License (see `assets/fonts`).
