# ARMS Media Solutions website

The website of ARMS Media Solutions, a film and video production house in Sheikh Zayed, Giza.

- **Live preview:** https://wai-solutions.github.io/arms-media/
- **Download the code (zip):** https://github.com/wai-solutions/arms-media/archive/refs/heads/main.zip
- **Clone it:** `git clone https://github.com/wai-solutions/arms-media.git`

## What it is

A plain static website: HTML, CSS and JavaScript files, with no build step, no framework, no database and no server code. Every page is a folder with an `index.html`, for example `about/index.html` for `/about/`. All links are relative, so the site works at a domain root (`https://armsmediasolutions.com/`) or inside a sub-folder (`/arms-media/`).

| Folder or file | What it holds |
|---|---|
| `index.html` | Homepage |
| `work/`, `industries/`, `services/`, `about/`, `contact/`, `guides/`, `faq/`, `privacy/` | Main pages |
| `*-video-production*/`, `tv-*/`, `music-*/`, `event-*/`, `motion-*/`, `film-*/`, `social-*/`, `ai-*/` | Service pages |
| `work/<project>/` | One page per project |
| `assets/style.css`, `assets/app.js` | Base styles and behaviour (menu, film player, WhatsApp bar) |
| `assets/fx.css`, `assets/fx.js` | Motion layer: splash screen, smooth scroll, pinned and parallax sections, hero film grid |
| `assets/vendor/` | GSAP 3.15.1, ScrollTrigger and Lenis, self-hosted |
| `assets/f/` | Fonts (Montserrat for text, Hanken Grotesk for titles) |
| `assets/film/` | The project films (MP4), about 340 MB |
| `assets/cv/`, `assets/cl/`, `assets/t/`, `assets/og/` | Project covers, client logos, thumbnails, share images |
| `404.html` | Not-found page |

## Run it on your computer

Any static file server works, for example:

```
cd arms-media
python3 -m http.server 8000
```

Then open http://localhost:8000/. Opening the files directly with `file://` will not play the films, so use a server.

## Deploy

Upload the whole folder as it is to any static host. Nothing has to be built or installed.

- **GitHub Pages (current preview):** Settings → Pages → Deploy from a branch → `main` / root. Each push to `main` publishes in about 2 minutes.
- **Netlify, Vercel or Cloudflare Pages:** connect this repository, leave the build command empty and set the publish directory to `/` (the repository root).
- **cPanel or any shared hosting:** upload the contents of the repository into `public_html` (or the domain's web root) with File Manager or FTP. Do not upload the `.git` folder.

### Production domain

This is the **launch build** for https://armsmediasolutions.com/

- Indexing is allowed (`robots.txt`, `sitemap.xml`). Only `404.html` stays `noindex`.
- Every page has a canonical link, `og:url` and share image on the production domain.
- On GitHub Pages, set the custom domain under Settings > Pages only when DNS is ready, then turn on Enforce HTTPS.
- Redirect `www` to the bare domain, on HTTPS.

### Caching

CSS and JS files are loaded with a version number, for example `fx.css?v=39`. After changing a CSS or JS file, raise its number in all HTML files so visitors get the new version:

```
grep -rl "fx.css?v=39" --include=*.html . | xargs sed -i 's/fx\.css?v=39/fx.css?v=40/g'
```

## Contact details used on the site

- WhatsApp and phone: +20 120 777 66 19 (all WhatsApp buttons open a chat with this number)
- Studio: Sheikh Zayed, Giza
