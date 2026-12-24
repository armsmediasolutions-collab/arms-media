# ARMS Media Solutions website

The website of ARMS Media Solutions, a film and video production house in Sheikh Zayed, Giza.

- **Live site:** https://armsmediasolutions.com/
- **Download the code (zip):** https://github.com/armsmediasolutions-collab/arms-media/archive/refs/heads/main.zip
- **Clone it:** `git clone https://github.com/armsmediasolutions-collab/arms-media.git`

## What it is

A static website: HTML, CSS and JavaScript files, with a small build step for the editable content. No framework, no database and no server code. Every page is a folder with an `index.html`, for example `about/index.html` for `/about/`. All links are relative, so the site works at a domain root (`https://armsmediasolutions.com/`) or inside a sub-folder (`/arms-media/`).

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

## The editing panel

The team edits the site at https://app.pagescms.org. `.pages.yml` describes the forms. Every save is a commit, and Cloudflare publishes it.

| Folder | What it holds |
|---|---|
| `content/projects/` | One file per project |
| `content/home.json`, `clients.json`, `contact.json`, `faq.json`, `work.json` | Homepage, client logos, phone numbers, questions, Work page sections |
| `content/pages/` | Intro, text blocks, questions and Google text of the other pages |
| `uploads/` | Pictures, logos and films added from the panel |
| `build/` | Combines the HTML pages with this content |

The HTML pages stay the source of the design. The build changes a page only where the content differs from it, so unedited content comes out exactly as it is in the HTML. New projects get their page, cards and picture sizes from the build.

- A project that is hidden, or has no file in `content/projects/`, is left out of the whole site.
- A new project without a cover picture stays off the site. The build log says why.
- DRP9 has its own page design. Its extra films and closing sections are edited in `work/drp9/index.html`.

## Build and run

```
npm install
npm run build
cd dist && python3 -m http.server 8000
```

## Deploy

Cloudflare Pages, connected to this repository: build command `npm run build`, output directory `dist`, production branch `main`. Files over 25 MB make a deployment fail.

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
