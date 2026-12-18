# Self-hosted front-end libraries

RapR has **no runtime CDN dependencies**. Everything the page needs is served
from this directory (mounted at `/assets/vendor/`). Last vendored 2026-12-17.

| Asset | Version | Source | License |
|---|---|---|---|
| `tailwind.css` | Tailwind CSS 3.4.19 (precompiled, minified) | Built in-repo: `npm run build:css` from `tailwind.config.js` + `tailwind.input.css`, content-scanned from `index.html` | MIT (tailwindcss package license) |
| `js/hammer.min.js` | Hammer.js 2.0.8 (banner in file reads 2.0.7, upstream quirk) | cdnjs | MIT — `js/HAMMER-LICENSE.md` |
| `fontawesome/` | Font Awesome Free 6.4.0 (CSS + woff2 webfonts) | cdnjs | Icons CC BY 4.0, fonts SIL OFL 1.1, code MIT — `fontawesome/LICENSE.txt` |
| `fonts/montserrat.css` + `*.woff2` | Montserrat (Google Fonts, weights 400/500/700/900, all subsets) | fonts.googleapis.com / fonts.gstatic.com | SIL OFL 1.1 — `fonts/MONTSERRAT-OFL.txt` |
| Socket.IO client | 4.8.4 | Not a file here: served by the `socket.io` server package itself at `/socket.io/socket.io.js`, so the client always matches the server | MIT |

## Why Tailwind is a build, not a download

The old page used the Tailwind Play CDN, which compiles classes in the
browser. The replacement is a static build whose content scan covers
`index.html` — the only app page. Every utility class in the app, including
the ones inside JS template literals, is written literally in that file, and
no class names are constructed by concatenation (e.g. `bg-${color}`), which
`test/vendor.test.js` guards. If you add markup anywhere else, add the file
to `content` in `tailwind.config.js` and rebuild.

To update Tailwind output after editing `index.html`:

```sh
npm install   # once, installs the tailwindcss devDependency
npm run build:css
```
