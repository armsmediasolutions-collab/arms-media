// Builds the public site into dist/ from the HTML pages in this repository
// plus the editable content in content/ and uploads/.
// Content that nobody has edited comes out exactly as it is in the HTML.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { dec, esc, attr, clean, strip, rich, rx, setInner, setAttr, walk, slugify, proseToText, textToProse, mp4Size, parseLink } from './lib.mjs'

const ROOT = process.cwd(), OUT = path.join(ROOT, 'dist'), SITE = 'https://armsmediasolutions.com/'
const SKIP = new Set(['.git', '.github', 'node_modules', 'dist', 'build', 'content', 'uploads', '.pages.yml', '.gitignore', 'package.json', 'package-lock.json', 'README.md'])
const MAX = 25 * 1024 * 1024
const warnings = [], warn = (m) => { warnings.push(m); console.warn('! ' + m) }
const json = (p, d) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')) } catch (e) { if (d === undefined) throw new Error(`${p}: ${e.message}`); if (fs.existsSync(path.join(ROOT, p))) warn(`${p} could not be read, so the original text is used`); return d } }
const plain = (s) => { try { return decodeURIComponent(s) } catch { return s } }
const sum = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8)
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>'
const PLAY2 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>'
const AR = (s) => `<span class="arl"><span lang="ar" dir="rtl">${esc(s)}</span></span>`, ARL = /<span class="arl"><span lang="ar" dir="rtl">([\s\S]*?)<\/span><\/span>/
const CAT = { commercials: 'Commercials', realestate: 'Real estate', tvfilm: 'TV & film', social: 'Social & motion', ai: 'AI productions' }

/* ---------- copy the site ---------- */
fs.rmSync(OUT, { recursive: true, force: true })
for (const e of fs.readdirSync(ROOT)) if (!SKIP.has(e)) fs.cpSync(path.join(ROOT, e), path.join(OUT, e), { recursive: true })
const pages = {}
for (const f of walk(OUT).filter((f) => f.endsWith('.html'))) pages[path.relative(OUT, f).replaceAll('\\', '/')] = fs.readFileSync(f, 'utf8')
const original = { ...pages }
const up = (p) => '../'.repeat(p.split('/').length - 1)

/* ---------- pictures ---------- */
let sharp
const pic = async () => (sharp ??= (await import('sharp')).default)
const SIZES = { bg: [960, 540], small: [640, 360], big: [900, 563], wide: [1200, 675], feat: [1600, 800], cv: [1600, 900], cv8: [800, 450], og: [1200, 630], main: [1280, null], tall: [720, 1280], still: [960, null], logo: [480, 240] }
const made = new Map()
/** Make one size of an uploaded picture; returns { src, w, h } with a site-root path. */
async function image(src, size) {
  const key = src + '|' + size
  if (made.has(key)) return made.get(key)
  const file = path.join(ROOT, plain(src.split('?')[0]).replace(/^\/+/, ''))
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file)) { warn(`Picture not found: ${src}`); made.set(key, null); return null }
  let r = null
  try {
    const buf = fs.readFileSync(file), S = await pic(), [w, h] = SIZES[size], ext = size === 'og' ? 'jpg' : 'webp'
    const rel = `assets/u/${slugify(path.basename(file, path.extname(file))) || 'picture'}-${sum(buf)}-${size}.${ext}`
    let im = S(buf, { failOn: 'none' }).rotate()
    if (size === 'logo') im = im.resize(w, h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    else im = h ? im.resize(w, h, { fit: 'cover', position: 'attention' }) : im.resize({ width: w, withoutEnlargement: true })
    const { data, info } = await (ext === 'jpg' ? im.flatten({ background: '#0b0b0c' }).jpeg({ quality: 84 }) : im.webp({ quality: size === 'logo' ? 90 : 80 })).toBuffer({ resolveWithObject: true })
    fs.mkdirSync(path.join(OUT, 'assets/u'), { recursive: true }); fs.writeFileSync(path.join(OUT, rel), data)
    r = { src: rel, w: info.width, h: info.height }
  } catch (e) { warn(`Picture could not be used: ${src} (${e.message})`) }
  made.set(key, r); return r
}

/* ---------- films ---------- */
function film(file, link, label) {
  if (clean(file)) {
    const rel = plain(file).replace(/^\/+/, ''), abs = path.join(ROOT, rel)
    if (!rel.startsWith('uploads/') || !fs.existsSync(abs)) warn(`Film not found for ${label}: ${file}`)
    else if (fs.statSync(abs).size > MAX) warn(`Film for ${label} is over 25 MB and was left out: ${file}`)
    else {
      const o = path.join(OUT, rel); fs.mkdirSync(path.dirname(o), { recursive: true }); fs.copyFileSync(abs, o)
      const s = mp4Size(abs), r = s ? s[0] / s[1] : 16 / 9
      return { v: 'f-' + sum(rel), f: encodeURI(rel), r: r.toFixed(4), page: '/' + encodeURI(rel), tall: r < 1 }
    }
  }
  if (clean(link)) {
    const l = parseLink(link)
    if (!l) warn(`The film link for ${label} is not a YouTube, Vimeo or Google Drive link: ${link}`)
    else return { v: l.id, e: l.embed, r: l.tall ? '0.5625' : '1.7778', page: l.page, tall: !!l.tall }
  }
  return null
}
const data = (f, title) => `data-v="${attr(f.v)}"${f.f ? ` data-f="${attr(f.f)}"` : ''}${f.e ? ` data-e="${attr(f.e)}"` : ''} data-r="${f.r}" data-t="${attr(title)}"`
const watch = (f, title, cls = 'watch', verb = 'Watch') => `<a class="${cls}" href="${attr(f.page)}" target="_blank" rel="noopener" ${data(f, title)} aria-label="${verb}: ${attr(title)}">${verb === 'Play' ? PLAY2 : PLAY + '<span>Watch</span>'}</a>`

/* ---------- content ---------- */
const contact = json('content/contact.json', {}), homeC = json('content/home.json', {}), workC = json('content/work.json', {})
const digits = (s) => clean(s).replace(/\D/g, ''), OLD = { show: '+20 120 777 66 19', num: '201207776619' }
const projects = {}
for (const f of fs.readdirSync(path.join(ROOT, 'content/projects')).filter((f) => f.endsWith('.json')).sort()) {
  const slug = slugify(f.slice(0, -5)) || 'project-' + sum(f)
  const p = json('content/projects/' + f, null)
  if (!p || !clean(p.name)) { warn(`Skipped ${f}: it has no name`); if (pages[`work/${slug}/index.html`]) projects[slug] = { slug, broken: true, visible: true }; continue }
  projects[slug] = { ...p, slug, name: clean(p.name), visible: p.visible !== false }
}

/* what the original pages say about each project */
const CARD = /<article class="card(?: [^"]*)?"[\s\S]*?<\/article>/g
const cardSlug = (c) => c.match(/href="(?:\.\.\/)*work\/([\w-]+)\/"/)?.[1]
const base = {}, smallBase = {}
for (const G of original['work/index.html'].matchAll(/<section class="grp" id="([\w-]+)">[\s\S]*?<\/section>/g)) for (const [c] of G[0].matchAll(CARD)) {
  const s = cardSlug(c); if (!s) continue
  base[s] = { section: G[1], card: c, name: strip(c.match(/<b>([\s\S]*?)<\/b>/)[1].replace(ARL, '')), ar: strip(c.match(ARL)?.[1] ?? ''), kind: strip(c.match(/<i>([\s\S]*?)<\/i>/)[1]), desc: clean(strip(c.match(/<p class="desc">([\s\S]*?)<\/p>/)[1])), film: c.match(/data-v="([^"]+)"/)?.[1] ?? null, f: c.match(/data-f="([^"]+)"/)?.[1] ?? null }
}
for (const [p, h] of Object.entries(original)) for (const [c] of h.matchAll(CARD)) { const s = cardSlug(c); if (s && !/class="card wc/.test(c)) smallBase[s] ??= c.replace(/class="card[^"]*"/, 'class="card"').replaceAll(up(p) + 'work/', '%%work/').replaceAll(up(p) + 'assets/', '%%assets/') }
const visible = (s) => projects[s]?.visible === true
const hidden = Object.keys(base).filter((s) => !visible(s))

/* work out each project's film and pictures once */
for (const p of Object.values(projects)) {
  if (p.broken) continue
  const b = base[p.slug]
  p.isNew = !b
  p.film = film(p.film_file, p.film_link, p.name)
  p.cover = clean(p.cover)
  p.ar = clean(p.name_ar); p.kind = clean(p.kind) || b?.kind || 'Film'; p.line = clean(p.line); p.description = clean(p.description); p.client = clean(p.client)
  p.categories = (Array.isArray(p.categories) ? p.categories : [p.categories]).filter((c) => CAT[c])
  if (!p.categories.length) p.categories = b ? b.card.match(/data-cat="([^"]*)"/)[1].split(' ') : ['commercials']
  p.renamed = !!b && b.name !== p.name
  p.redescribed = !!b && !!p.description && b.desc !== p.description
  p.alt = `${p.name}: ${(p.description || p.kind).replace(/^[A-Z](?=[a-z\s])/, (c) => c.toLowerCase()).replace(/\.$/, '')}`
}
for (const p of Object.values(projects)) if (p.isNew && p.visible && !(p.cover && await image(p.cover, 'small'))) { warn(`${p.name} is not on the site yet: it needs a cover picture`); p.visible = false }

/* ---------- cards ---------- */
const more = (p) => { const n = 1 + (p.more_films?.length ?? 0); return p.isNew && n > 1 ? `<span class="more">${n} pieces</span>` : '' }
async function newCard(p, pre, big) {
  const im = await image(p.cover, big ? 'big' : 'small'), url = `${pre}work/${p.slug}/`
  const w = p.film ? watch(p.film, p.name, big ? 'watch big' : 'watch') : '<span class="viewtag">Stills only</span>'
  const go = `<a class="wp" href="${url}"${p.film ? ' ' + data(p.film, p.name) : ''}>${p.film ? 'Watch' : 'View'} project <span aria-hidden="true">→</span></a>`
  return `<article class="card${big ? ` wc" data-first="${p.categories[0]}` : ''}" data-cat="${p.categories.join(' ')}"><div class="media"><a class="cover" href="${url}" tabindex="-1" aria-hidden="true"><img src="${pre}${im.src}" width="${im.w}" height="${im.h}" alt="${attr(p.alt)}" loading="lazy" decoding="async">${big ? `<span class="wt"><b>${esc(p.name)}${p.ar ? AR(p.ar) : ''}</b><i>${esc(p.kind)}</i></span>` : ''}</a>${w}${more(p)}</div><div class="cap">${big ? '' : `<h3><a href="${url}">${esc(p.name)}: ${esc(p.kind)}</a></h3>${p.ar ? AR(p.ar) : ''}<p class="meta">${esc(p.line || p.kind)}</p>`}<p class="desc">${esc(p.description)}</p>${p.client ? `<p class="cl">Client: <b>${esc(p.client)}</b></p>` : ''}${go}</div></article>`
}
const swapImg = (h, im, pre) => h.replace(/<img [^>]*>/, (t) => t.replace(/ srcset="[^"]*"| sizes="[^"]*"/g, '').replace(/src="[^"]*"/, `src="${pre}${im.src}"`).replace(/width="\d+"/, `width="${im.w}"`).replace(/height="\d+"/, `height="${im.h}"`))
async function editCard(c, p, pre) {
  const big = /class="card wc/.test(c)
  const b = base[p.slug]
  if (p.renamed || p.ar !== b.ar) { c = c.replace(/(<span class="wt"><b>)[\s\S]*?(<\/b>)/, (m, x, y) => x + esc(p.name) + (p.ar ? AR(p.ar) : '') + y); if (!big) c = c.replace(/(<\/h3>)(<span class="arl"><span[^>]*>[\s\S]*?<\/span><\/span>)?/, (m, x) => x + (p.ar ? AR(p.ar) : '')) }
  if (p.kind !== b.kind) c = setInner(c, '</b><i>', '</i></span>', p.kind)
  if (p.renamed || p.kind !== b.kind) c = setInner(c, '<h3><a href="[^"]*">', '</a>', `${p.name}: ${p.kind}`)
  if (p.line) c = setInner(c, '<p class="meta">', '</p>', p.line)
  if (p.description) c = setInner(c, '<p class="desc">', '</p>', p.description)
  if (p.client) c = setInner(c, '<p class="cl">Client: <b>', '</b>', p.client)
  if (p.renamed || p.redescribed) c = c.replace(/(<img [^>]*alt=")[^"]*"/, (m, a) => a + attr(p.alt) + '"')
  const cats = c.match(/data-cat="([^"]*)"/)[1].split(' ')
  if ([...cats].sort().join() !== [...p.categories].sort().join()) { c = c.replace(/data-cat="[^"]*"/, `data-cat="${p.categories.join(' ')}"`).replace(/data-first="[^"]*"/, `data-first="${p.categories[0]}"`) }
  if (p.cover) { const im = await image(p.cover, big ? 'big' : 'small'); if (im) c = swapImg(c, im, pre) }
  if (p.film && !base[p.slug].film) c = c.replace('<span class="viewtag">Stills only</span>', () => watch(p.film, p.name, big ? 'watch big' : 'watch')).replace(/(<a class="wp" href="[^"]*")([^>]*)>View project/, (m, a) => `${a} ${data(p.film, p.name)}>Watch project`)
  return c
}
const replaceAsync = async (h, re, fn) => { const out = []; let i = 0; for (const m of h.matchAll(re)) { out.push(h.slice(i, m.index), await fn(...m)); i = m.index + m[0].length } return out.join('') + h.slice(i) }

/* ---------- project pages ---------- */
const factsHtml = (facts) => facts.filter((f) => clean(f?.label) && clean(f?.value)).map((f) => `<div><dt>${esc(clean(f.label))}</dt><dd>${esc(clean(f.value))}</dd></div>`).join('')
const list = (v) => (Array.isArray(v) ? v : v ? [v] : [])
async function gallery(stills, name, pre) {
  const ims = (await Promise.all(list(stills).map((s) => image(s, 'still')))).filter(Boolean)
  return ims.length ? `<div class="${ims.length === 3 ? 'edi e3' : 'gal'}">${ims.map((im, i) => `<img src="${pre}${im.src}" width="${im.w}" height="${im.h}" alt="Still ${i + 1} from ${attr(name)}" loading="lazy" decoding="async">`).join('')}</div>` : ''
}
async function tile(cover, f, title, pre, first) {
  const im = await image(cover, f?.tall ? 'tall' : 'main'); if (!im) return ''
  return `<div class="vtile${f ? (f.tall ? ' tall' : '') : ' still'}"><img src="${pre}${im.src}" width="${im.w}" height="${im.h}" alt="Still from ${attr(title)}" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">${f ? watch(f, title, 'watch big') : ''}${f?.f ? `<noscript><video controls preload="none" poster="${pre}${im.src}" src="${pre}${attr(f.f)}" title="${attr(title)}"></video></noscript>` : ''}</div>`
}
async function extraFilms(p, pre) {
  let out = ''
  for (const [i, m] of list(p.more_films).entries()) {
    const title = clean(m?.title) || `${p.name}, film ${i + 2}`, f = film(m?.film_file, m?.film_link, `${p.name} (${title})`), t = await tile(clean(m?.cover) || p.cover, f, title, pre, false)
    if (!t) { warn(`An extra film on ${p.name} needs a cover picture: ${title}`); continue }
    out += `<section class="piece alt"><div class="wrap"><div class="phd"><p class="tagl">${esc(title)}</p></div><div class="pmedia">${t}</div>${clean(m?.text) ? `<div class="ptext"><p class="story">${rich(clean(m.text))}</p></div>` : ''}</div></section>`
  }
  return out
}
const ldEdit = (h, fn) => h.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (m, a, b, c) => { const o = JSON.parse(b); return fn(o) === false ? m : a + JSON.stringify(o).replace(/</g, '\\u003c') + c })
function seo(h, s, page) {
  const o = original[page] ?? '', t0 = clean(strip(o.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '')), d0 = clean(dec(o.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''))
  const t = clean(s?.title), d = clean(s?.description)
  if (t && t !== t0) { h = setInner(h, '<title>', '</title>', t); h = setAttr(h, '<meta property="og:title" content="', t) }
  if (d && d !== d0) { h = setAttr(h, '<meta name="description" content="', d); h = setAttr(h, '<meta property="og:description" content="', d) }
  return h
}
const wa = (t) => `https://wa.me/${OLD.num}?text=${encodeURIComponent(t).replace(/'/g, '%27')}`

async function editPage(p) {
  const file = `work/${p.slug}/index.html`, pre = '../../', b = base[p.slug]; let h = pages[file]
  const i = h.indexOf('<main'), j = h.indexOf('</main>'); let head = h.slice(0, i), m = h.slice(i, j), tail = h.slice(j)
  if (p.renamed) {
    m = m.replace(new RegExp(`( / )${rx(esc(b.name))}(</p>)`), (x, a, c) => a + esc(p.name) + c); m = setInner(m, '<h1>', '</h1>', p.name)
    m = m.replaceAll(encodeURIComponent(b.name), encodeURIComponent(p.name))
    head = ldEdit(head, (o) => { for (const g of o['@graph']) { if (g['@type'] === 'CreativeWork') g.name = p.name; if (g['@type'] === 'BreadcrumbList') g.itemListElement.at(-1).name = p.name } })
  }
  if (p.ar !== b.ar) m = m.replace(/(<\/h1>)(<p class="arl big">[\s\S]*?<\/p>)?/, (x, a) => a + (p.ar ? `<p class="arl big"><span lang="ar" dir="rtl">${esc(p.ar)}</span></p>` : ''))
  if (p.line) m = setInner(m, '<p class="pline">', '</p>', p.line)
  const cut = m.search(/<section class="(?:piece|sec dabout)/); let top = m.slice(0, cut), rest = m.slice(cut)
  if (clean(p.tagline)) top = /<p class="(?:tagl|dtag)">/.test(top) ? setInner(top, '<p class="(?:tagl|dtag)">', '</p>', p.tagline) : top.replace(/<\/h1>(?:<p class="arl big">[\s\S]*?<\/p>)?/, (x) => `${x}<p class="tagl">${esc(clean(p.tagline))}</p>`)
  const e = rest.indexOf('</section>') + 10; let piece = rest.slice(0, e); rest = rest.slice(e)
  if (clean(p.story)) {
    const was = clean(strip(piece.match(/<p class="story">([\s\S]*?)<\/p>/)?.[1] ?? piece.match(/<div class="prose"><p>([\s\S]*?)<\/p>/)?.[1] ?? ''))
    if (was !== clean(p.story)) {
      piece = setInner(piece, '<p class="story">|<div class="prose"><p>', '</p>', p.story, { encode: rich })
      head = ldEdit(head, (o) => { for (const g of o['@graph']) if (g['@type'] === 'CreativeWork') g.description = clean(p.story) })
    }
  }
  if (list(p.facts).length) piece = piece.replace(/(<dl(?: class="dfacts")?>)([\s\S]*?)(<\/dl>)/, (x, a, c, d) => { const now = factsHtml(p.facts); return clean(dec(c)) === clean(dec(now)) ? x : a + now + d })
  if (p.cover) {
    const bg = await image(p.cover, 'bg'), og = await image(p.cover, 'og'), tall = /<div class="vtile tall/.test(piece), im = await image(p.cover, tall ? 'tall' : 'main')
    if (bg) top = top.replace(/<img class="pbg"[^>]*>/, (t) => swapImg(t, bg, pre))
    if (im) piece = piece.replace(/(<div class="vtile[^"]*">)(<img [^>]*>)/, (x, a, t) => a + swapImg(t, im, pre))
    if (og) head = head.replace(/(<meta property="og:image" content=")[^"]*/, (x, a) => a + SITE + og.src)
  }
  if (p.film && !b.film) {
    piece = piece.replace(/<div class="vtile still">(<img [^>]*>)<\/div>/, (x, t) => `<div class="vtile">${t}${watch(p.film, p.name, 'watch big')}</div>`)
    top = top.replace(/<p class="stillhero">[\s\S]*?<\/p>/, '')
  }
  const g = await gallery(p.stills, p.name, pre)
  if (g) piece = /<div class="(?:edi e3|gal)">/.test(piece) ? piece.replace(/<div class="(?:edi e3|gal)">[\s\S]*?<\/div>/, () => g) : piece.replace(/<\/div><\/section>$/, () => g + '</div></section>')
  const extra = await extraFilms(p, pre)
  if (extra) { const k = rest.search(/<section class="(?!piece)/); rest = rest.slice(0, k) + extra + rest.slice(k) }
  pages[file] = seo(head + top + piece + rest + tail, p.seo, file)
}

async function newPage(p, mates) {
  const src = original['work/nile-view/index.html'], pre = '../../', url = `${SITE}work/${p.slug}/`
  const s = clean(p.seo?.title) || `${p.name}: ${p.kind.toLowerCase()} | ARMS Media Solutions`, d = clean(p.seo?.description) || clean(p.description).slice(0, 155)
  let h = src.slice(0, src.indexOf('<main')), tail = src.slice(src.indexOf('</main>'))
  h = h.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(s)}</title>`)
  for (const [k, v] of [['name="description"', d], ['property="og:title"', s], ['property="og:description"', d], ['property="og:url"', url], ['property="og:image:alt"', p.name], ['property="og:image"', SITE + (await image(p.cover, 'og')).src]]) h = h.replace(new RegExp(`(<meta ${k} content=")[^"]*`), (x, a) => a + attr(v))
  h = h.replace(/(<link rel="canonical" href=")[^"]*/, (x, a) => a + url)
  h = ldEdit(h, (o) => { for (const g of o['@graph']) {
    if (g['@type'] === 'CreativeWork') { Object.assign(g, { name: p.name, description: clean(p.story) || p.description, about: p.kind.toLowerCase(), url, image: SITE + made.get(p.cover + '|og').src }); delete g.video }
    if (g['@type'] === 'BreadcrumbList') Object.assign(g.itemListElement.at(-1), { name: p.name, item: url })
  } })
  const bg = await image(p.cover, 'bg'), facts = factsHtml(list(p.facts)), n = mates[0]
  const ask = `<a class="btn red" href="${wa(p.film ? `Hello ARMS, I would like to talk about a film like ${p.name}.` : `Hello ARMS, could I see the film for ${p.name}?`)}" rel="noopener">${p.film ? 'Ask about a film like this' : 'Ask for the film'}</a>`
  let m = `<main id="main"><section class="phead"><img class="pbg" src="${pre}${bg.src}" width="${bg.w}" height="${bg.h}" alt="" decoding="async"><div class="pshade"></div><div class="wrap pin"><p class="crumb"><a href="../../">Home</a> / <a href="../../work/">Work</a> / ${esc(p.name)}</p><p class="pline">${esc(p.line || p.kind)}</p><h1>${rich(p.name)}</h1>${p.ar ? `<p class="arl big"><span lang="ar" dir="rtl">${esc(p.ar)}</span></p>` : ''}${clean(p.tagline) ? `<p class="tagl">${rich(clean(p.tagline))}</p>` : ''}</div></section>`
  m += `<section class="piece"><div class="wrap"><div class="pmedia">${await tile(p.cover, p.film, p.name, pre, true)}</div><div class="ptext"><p class="story">${rich(clean(p.story) || p.description)}</p>${facts ? `<dl>${facts}</dl>` : ''}<p>${ask}</p></div>${await gallery(p.stills, p.name, pre)}</div></section>${await extraFilms(p, pre)}`
  if (mates.length > 1) m += `<section class="wrap related"><h2>More work</h2><div class="lay lay-trio">${(await Promise.all(mates.slice(1, 4).map((x) => smallCard(x, pre)))).join('').replaceAll('class="card"', 'class="card s4"')}</div></section>`
  if (n) m += `<section class="wrap nextp"><p class="eyebrow">Next project</p><div class="nextc">${await smallCard(n, pre)}</div></section>`
  m += src.slice(src.indexOf('<section class="cta-band slim">'), src.indexOf('</main>'))
  pages[`work/${p.slug}/index.html`] = h + m + tail
}
async function smallCard(slug, pre) { const p = projects[slug]; return p.isNew ? newCard(p, pre, false) : editCard(smallBase[slug].replaceAll('%%', pre), p, pre) }

/* ---------- 1. every card on every page ---------- */
for (const [f, h] of Object.entries(pages)) if (f !== 'work/index.html') pages[f] = await replaceAsync(h, CARD, async (c) => {
  const s = cardSlug(c); if (!s || !base[s]) return c
  if (visible(s)) return projects[s].broken ? c : editCard(c, projects[s], up(f))
  return '\u0000GONE\u0000'
})

/* ---------- 2. project pages ---------- */
for (const p of Object.values(projects)) if (base[p.slug] && p.visible && !p.broken) await editPage(p)

/* ---------- 3. work page ---------- */
{
  let h = pages['work/index.html']; const pre = '../'
  const info = Object.fromEntries(list(workC.sections).map((s) => [s.id, s]))
  h = await replaceAsync(h, /<section class="grp" id="([\w-]+)">([\s\S]*?<div class="wgrid">)([\s\S]*?)(<\/div><\/section>)/g, async (all, id, head, body, end) => {
    const ask = body.match(/<article class="card ask[\s\S]*?<\/article>/)?.[0] ?? ''
    const order = [...body.matchAll(CARD)].map(([c]) => cardSlug(c)).filter((s) => base[s])
    const here = Object.values(projects).filter((p) => p.visible && (p.broken ? base[p.slug]?.section : clean(p.section) || base[p.slug]?.section || 'commercials') === id)
    const num = (p) => (p.broken ? (order.indexOf(p.slug) + 1) * 10 : Number.isFinite(+p.position) && p.position !== '' && p.position !== null && p.position !== undefined ? +p.position : 1e6)
    here.sort((x, y) => num(x) - num(y) || order.indexOf(x.slug) - order.indexOf(y.slug) || x.name.localeCompare(y.name))
    if (!here.length) return ''
    const cards = []; for (const p of here) cards.push(p.isNew ? await newCard(p, pre, true) : p.broken ? base[p.slug].card : await editCard(base[p.slug].card, p, pre))
    head = setInner(head, '<h2>', '</h2>', clean(info[id]?.title) || null); head = setInner(head, '<div class="grphead"><h2>[^<]*</h2><p>', '</p>', clean(info[id]?.text) || null)
    return `<section class="grp" id="${id}">${head}${cards.join('')}${ask}${end}`
  })
  const fs0 = h.match(/<section class="featsec">[\s\S]*?<\/section>/)?.[0], fslug = fs0?.match(/work\/([\w-]+)\//)?.[1]
  if (fs0 && !visible(fslug)) h = h.replace(fs0, '')
  // the list of projects that search engines read
  h = ldEdit(h, (o) => {
    const l = JSON.stringify(o).includes('"ItemList"') && o['@graph'].map((g) => (g['@type'] === 'ItemList' ? g : g.mainEntity)).find((g) => g?.['@type'] === 'ItemList'); if (!l) return false
    const slug = (x) => x.url.match(/work\/([\w-]+)\//)?.[1], was = l.itemListElement.map((x) => [slug(x), x.name])
    const now = was.filter(([s]) => !base[s] || visible(s)).map(([s, n]) => [s, projects[s]?.renamed ? projects[s].name : n]).concat(Object.values(projects).filter((p) => p.visible && p.isNew).map((p) => [p.slug, p.name]))
    if (JSON.stringify(was) === JSON.stringify(now)) return false
    l.itemListElement = now.map(([s, name], i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}work/${s}/`, name })); if ('numberOfItems' in l) l.numberOfItems = now.length
  })
  pages['work/index.html'] = h
}
const known = new Set([...original['work/index.html'].matchAll(/<section class="grp" id="([\w-]+)">/g)].map((m) => m[1]))
for (const p of Object.values(projects)) if (p.visible && !p.broken && clean(p.section) && !known.has(clean(p.section))) warn(`${p.name} has an unknown Work page section: ${p.section}`)

/* ---------- 4. new projects ---------- */
const seq = Object.values(projects).filter((p) => p.visible && !p.broken)
for (const p of seq.filter((p) => p.isNew)) {
  const rank = (x) => (x.section === p.section ? 0 : 2) + (x.categories.some((c) => p.categories.includes(c)) ? 0 : 1)
  await newPage(p, seq.filter((x) => x !== p).sort((x, y) => rank(x) - rank(y) || (x.position ?? 1e6) - (y.position ?? 1e6)).slice(0, 4).map((x) => x.slug))
}
for (const p of seq) {
  for (const s of list(p.service_pages)) { const f = `${s}/index.html`; if (!pages[f]) continue; const k = pages[f].indexOf('id="films"'); if (k < 0) continue; const e = pages[f].indexOf('</section>', k), part = pages[f].slice(k, e); if (part.includes(`work/${p.slug}/"`)) continue; const q = part.lastIndexOf('</article>') + 10; if (q < 10) continue; pages[f] = pages[f].slice(0, k) + part.slice(0, q) + await smallCard(p.slug, '../') + part.slice(q) + pages[f].slice(e) }
  if (clean(p.industry)) {
    const f = 'industries/index.html', k = pages[f].indexOf(`indsec" id="${clean(p.industry)}"`); if (k < 0) continue
    const e = pages[f].indexOf('</section>', k), part = pages[f].slice(k, e), im = p.cover && await image(p.cover, 'bg')
    if (part.includes(`work/${p.slug}/"`) || !im) continue
    pages[f] = pages[f].slice(0, k) + part.replace(/<\/div><\/div>$/, () => `<a class="indc" href="../work/${p.slug}/"><span class="indm"><img src="../${im.src}" width="${im.w}" height="${im.h}" alt="" loading="lazy" decoding="async"></span><b>${esc(p.name)}</b><small>${esc(p.line || p.kind)}</small></a></div></div>`) + pages[f].slice(e)
  }
}

/* ---------- 5. homepage projects ---------- */
{
  let h = pages['index.html']
  h = await replaceAsync(h, /(<div class="xgrid" id="xgrid">)([\s\S]*?)(<a class="xcard xall")/g, async (all, a, body, z) => {
    const have = {}, order = []
    for (const [c] of body.matchAll(/<article class="xcard[\s\S]*?<\/article>/g)) { const s = c.match(/work\/([\w-]+)\//)[1]; have[s] = c; order.push(s) }
    let want = list(homeC.projects).map((s) => slugify(path.basename(String(s), '.json')) || 'project-' + sum(path.basename(String(s), '.json') + '.json')).filter((s, i, l) => l.indexOf(s) === i)
    if (!want.length) want = order
    const out = []
    for (const s of want) {
      const p = projects[s]; if (!p?.visible) continue
      let c = have[s]
      if (!c) {
        const local = p.cover || '/' + (original[`work/${s}/index.html`]?.match(/<div class="vtile[^"]*"><img src="(?:\.\.\/)*([^"?]+)/)?.[1] ?? '')
        const im = await image(local, 'cv'), im8 = await image(local, 'cv8'); if (!im || p.broken) continue
        const id = p.film ?? (base[s]?.film ? { v: base[s].film, f: base[s].f, r: base[s].card.match(/data-r="([^"]+)"/)[1], page: `https://drive.google.com/file/d/${base[s].film}/view` } : null)
        c = `<article class="xcard" data-cat="${p.categories.join(' ')}"><a class="xcover" href="work/${s}/"><img src="${im.src}" srcset="${im8.src} 800w, ${im.src} 1600w" sizes="(max-width:900px) 92vw, 40vw" width="1600" height="900" alt="${attr(p.alt)}" loading="lazy" decoding="async"><span class="xcap"><b><span class="pbk">${esc(p.name)}</span></b><small>${esc(CAT[p.categories[0]])} · ${esc(p.kind)}</small></span></a>${id ? watch(id, p.name, 'xplay', 'Play') : ''}</article>`
      } else if (!p.broken) {
        if (p.renamed) c = c.replace(/(<span class="xcap"><b>)[\s\S]*?(<\/b>)/, (m, x, y) => `${x}<span class="pbk">${esc(p.name)}</span>${y}`)
        if (p.kind !== base[s].kind) c = c.replace(/(<small>)[\s\S]*?(<\/small>)/, (m, x, y) => `${x}${esc(CAT[p.categories[0]])} · ${esc(p.kind)}${y}`)
        if (p.cover) { const im = await image(p.cover, 'cv'); if (im) c = swapImg(c, im, '') }
        if (p.film && !base[s].film) c = c.replace('</article>', () => watch(p.film, p.name, 'xplay', 'Play') + '</article>')
      }
      out.push(c)
    }
    return a + out.join('') + z
  })
  h = setInner(h, '<p class="sub">', '</p>', clean(homeC.intro) || null)
  let n = 0; const L = [homeC.real_estate_text, homeC.ai_text, homeC.contact_text]
  h = h.replace(/<p class="lead">[\s\S]*?<\/p>/g, (m) => setInner(m, '<p class="lead">', '</p>', clean(L[n++]) || null))
  pages['index.html'] = h
}

/* ---------- 6. renamed projects, new films, on every page ---------- */
let fx = fs.readFileSync(path.join(OUT, 'assets/fx.js'), 'utf8'), xjs = fs.readFileSync(path.join(OUT, 'assets/x.js'), 'utf8')
const fx0 = fx, xjs0 = xjs
for (const p of seq.filter((p) => !p.isNew)) {
  const b = base[p.slug]
  if (p.renamed) {
    fx = fx.replace(`'${b.name}','${p.slug}'`, () => `'${esc(p.name).replace(/'/g, '&#39;').replace(/\\/g, '')}','${p.slug}'`)
    for (const f in pages) pages[f] = pages[f]
      .replace(new RegExp(`(<a class="indc" href="[^"]*work/${p.slug}/">[\\s\\S]*?<b>)[^<]*`, 'g'), (m, a) => a + esc(p.name))
      .replace(new RegExp(`(<a href="[^"]*work/${p.slug}/"[^>]*><small>(?:Previous|Next)</small>)[^<]*`, 'g'), (m, a) => a + esc(p.name))
      .replace(new RegExp(`(data-t|aria-label)="((?:Watch: |Play: )?)${rx(attr(b.name))}"`, 'g'), (m, a, v) => (a === 'data-t' || v ? `${a}="${v}${attr(p.name)}"` : m))
  }
  if (p.line) for (const f of ['industries/index.html']) pages[f] = pages[f].replace(new RegExp(`(<a class="indc" href="[^"]*work/${p.slug}/">(?:(?!</a>)[\\s\\S])*?<small>)([^<]*)`, 'g'), (m, a, t) => (clean(dec(t)) === p.line ? m : a + esc(p.line)))
  if (p.cover) { const im = await image(p.cover, 'bg'); if (im) pages['industries/index.html'] = pages['industries/index.html'].replace(new RegExp(`(<a class="indc" href="[^"]*work/${p.slug}/"><span class="indm">)(<img [^>]*>)`, 'g'), (m, a, t) => a + swapImg(t, im, '../')) }
  if (p.film && b.film) for (const f in pages) {
    pages[f] = pages[f].replace(new RegExp(`<a [^>]*data-v="${rx(b.film)}"[^>]*>`, 'g'), (t) => {
      const title = dec(t.match(/data-t="([^"]*)"/)?.[1] ?? p.name)
      t = t.replace(/href="https:\/\/drive\.google\.com[^"]*"/, () => `href="${attr(p.film.page)}"`)
      return t.replace(/data-v="[^"]*"(?: data-f="[^"]*")? data-r="[^"]*" data-t="[^"]*"/, () => data(p.film, title))
    })
    if (f === `work/${p.slug}/index.html`) {
      pages[f] = p.film.f ? pages[f].replaceAll(b.f, p.film.f) : pages[f].replace(new RegExp(`<noscript><video[^>]*${rx(b.f)}[\\s\\S]*?</noscript>`), '')
      pages[f] = ldEdit(pages[f], (o) => { for (const g of o['@graph']) if (g['@type'] === 'CreativeWork') delete g.video })
    }
  }
}

/* ---------- 7. hidden projects leave no trace ---------- */
if (hidden.length) {
  const next = {}, prev = {}
  for (const s of Object.keys(base)) { const nav = original[`work/${s}/index.html`].match(/<div class="wrap pnav">([\s\S]*?)<\/div>/)?.[1] ?? ''; next[s] = nav.match(/href="[^"]*work\/([\w-]+)\/" class="r"/)?.[1]; prev[s] = nav.match(/href="[^"]*work\/([\w-]+)\/"><small>Previous/)?.[1] }
  const hop = (s, map) => { const seen = new Set(); while (s && !visible(s) && !seen.has(s)) { seen.add(s); s = map[s] } return s && visible(s) ? s : null }
  for (const s of hidden) { delete pages[`work/${s}/index.html`]; fs.rmSync(path.join(OUT, 'work', s), { recursive: true, force: true }); fx = fx.replace(new RegExp(`\\['[^']*','[^']*','${s}'\\],?`), '') }
  for (const f in pages) {
    let h = pages[f]; const me = f.match(/^work\/([\w-]+)\//)?.[1], pre = up(f)
    if (h.includes('\u0000GONE\u0000')) {
      const to = me && hop(next[me], next)
      h = await replaceAsync(h, /<div class="nextc">\u0000GONE\u0000<\/div>/g, async () => (to && to !== me ? `<div class="nextc">${await smallCard(to, pre)}</div>` : '\u0000CUT\u0000'))
      h = h.replace(/<section class="wrap nextp">(?:(?!<\/section>)[\s\S])*\u0000CUT\u0000<\/section>/g, '').replaceAll('\u0000GONE\u0000', '').replace(/<section class="wrap related"><h2>[^<]*<\/h2><div class="[^"]*"><\/div><\/section>/g, '')
    }
    for (const s of hidden) {
      if (!h.includes(`work/${s}/"`)) continue
      const L = `href="(?:\\.\\./)*work/${s}/"`
      h = h.replace(new RegExp(`<article class="xfeat[^"]*"(?:(?!</article>)[\\s\\S])*?${L}[\\s\\S]*?</article>`, 'g'), '').replace(new RegExp(`<a class="indc" ${L}>[\\s\\S]*?</a>`, 'g'), '')
      if (me) h = h.replace(new RegExp(`<a ${L}( class="r")?><small>(Previous|Next)</small>[^<]*</a>`, 'g'), (m, r, w) => { const to = hop(w === 'Next' ? next[me] : prev[me], w === 'Next' ? next : prev); return to && to !== me ? `<a href="${pre}work/${to}/"${r ?? ''}><small>${w}</small>${esc(projects[to].name ?? base[to].name)}</a>` : '' })
      h = h.replace(new RegExp(`<a class="leadimg" ${L}>([\\s\\S]*?)</a>`, 'g'), '<div class="leadimg">$1</div>').replace(new RegExp(`<a [^>]*${L}[^>]*>([\\s\\S]*?)</a>`, 'g'), '$1')
    }
    pages[f] = h
  }
}
pages['industries/index.html'] = pages['industries/index.html'].replace(/<section class="sec indsec"[\s\S]*?<\/section>/g, (s) => { const n = (s.match(/class="indc"/g) ?? []).length; return s.replace(/<p class="eyebrow">(\d+) projects?<\/p>/, (m, k) => (+k === n ? m : `<p class="eyebrow">${n} project${n === 1 ? '' : 's'}</p>`)) })

/* ---------- 8. page text, questions, numbers, clients ---------- */
const qa = (q) => list(q).filter((x) => clean(x?.question) && clean(x?.answer))
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const readQa = (h) => [...h.matchAll(/<div><dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd><\/div>/g)].map((m) => ({ question: clean(strip(m[1])), answer: clean(strip(m[2])) }))
const norm = (q) => qa(q).map((x) => ({ question: clean(x.question), answer: clean(x.answer) }))
const qaHtml = (q) => q.map((x) => `<div><dt>${rich(x.question)}</dt><dd>${rich(x.answer)}</dd></div>`).join('')
const qaLd = (h, q) => ldEdit(h, (o) => { const f = o['@graph'].find((g) => g['@type'] === 'FAQPage'); if (!f) return false; f.mainEntity = q.map((x) => ({ '@type': 'Question', name: x.question, acceptedAnswer: { '@type': 'Answer', text: x.answer } })) })
for (const f of fs.readdirSync(path.join(ROOT, 'content/pages')).filter((f) => f.endsWith('.json'))) {
  const c = json('content/pages/' + f, null), page = f === 'home.json' ? 'index.html' : f.slice(0, -5).replaceAll('--', '/') + '/index.html'
  if (!c || !pages[page]) continue
  let h = seo(pages[page], c.seo, page)
  if (clean(c.lead) && page !== 'index.html') h = setInner(h, '<p class="lead">', '</p>', c.lead, { encode: rich })
  let k = 0
  h = h.replace(/(<h2>)([\s\S]*?)(<\/h2><\/div><div class="prose">)([\s\S]*?)(<\/div><\/div><\/section>)/g, (m, a, t, b, body, z) => { const x = list(c.blocks)[k++]; if (!x) return m; const t2 = clean(x.heading), b2 = clean(x.text); return a + (t2 && t2 !== clean(strip(t.replace(/<br>/g, ''))) ? rich(t2) : t) + b + (b2 && b2 !== clean(proseToText(body)) ? textToProse(b2) : body) + z })
  const q = norm(c.questions)
  if (q.length) h = h.replace(/(<dl class="faq">)([\s\S]*?)(<\/dl>)/, (m, a, b, z) => (same(readQa(b), q) ? m : a + qaHtml(q) + z))
  if (q.length && !same(readQa(original[page].match(/<dl class="faq">([\s\S]*?)<\/dl>/)?.[1] ?? ''), q)) h = qaLd(h, q)
  pages[page] = h
}
{
  const c = json('content/faq.json', null), f = 'faq/index.html'
  if (c) {
    let h = setInner(pages[f], '<p class="lead">', '</p>', clean(c.lead) || null, { encode: rich })
    const re = /<h2 class="sgh">([\s\S]*?)<\/h2><dl class="faq">([\s\S]*?)<\/dl>/g, was = [...h.matchAll(re)].map((m) => ({ title: clean(strip(m[1])), questions: readQa(m[2]) })), now = list(c.groups).map((g) => ({ title: clean(g?.title), questions: norm(g?.questions) })).filter((g) => g.title && g.questions.length)
    if (now.length && !same(was, now)) { const s = h.search(re), l = [...h.matchAll(re)].at(-1); h = h.slice(0, s) + now.map((g) => `<h2 class="sgh">${esc(g.title)}</h2><dl class="faq">${qaHtml(g.questions)}</dl>`).join('') + h.slice(l.index + l[0].length); h = qaLd(h, now.flatMap((g) => g.questions)) }
    pages[f] = h
  }
}
{
  const N = homeC.numbers ?? {}, want = [N.brands, N.films, N.years, N.features]; let i = 0, h = pages['index.html'], k = h.indexOf('class="nums"')
  h = h.slice(0, k) + h.slice(k).replace(/(<span class="num" data-to=")(\d+)(">)(\d+)(<\/span>)/g, (m, a, x, b, y, z) => { const v = want[i++]; return Number.isInteger(v) && v > 0 && v !== +x ? a + v + b + v + z : m })
  pages['index.html'] = h
  if (Number.isInteger(N.films) && N.films > 0 && N.films !== 800) { pages['contact/index.html'] = pages['contact/index.html'].replace('800+', `${N.films}+`); fx = fx.replace('<b>800+</b> films', `<b>${N.films}+</b> films`) }
}
{
  const c = json('content/clients.json', null); let h = pages['index.html']
  if (c) {
    const k = h.indexOf('id="clients"'); h = h.slice(0, k) + setInner(h.slice(k), '<p class="lsub">', '</p>', clean(c.line) || null)
    // logos that came with the site keep their original file
    const originals = {}; for (const m of original['index.html'].matchAll(/<(?:div|a) class="lt2[^>]*><img src="([^"]+)"/g)) { const f = path.join(ROOT, m[1].split('?')[0]); if (fs.existsSync(f)) originals[sum(fs.readFileSync(f))] ??= m[1] }
    const tiles = []
    for (const x of list(c.clients)) {
      const name = clean(x?.name), logo = clean(x?.logo); if (!name || !logo) continue
      let src = logo.replace(/^\/+/, ''); const kept = src.startsWith('uploads/') && fs.existsSync(path.join(ROOT, src)) && originals[sum(fs.readFileSync(path.join(ROOT, src)))]; if (kept) src = kept; else if (src.startsWith('uploads/')) { const im = await image(logo, 'logo'); if (!im) continue; src = im.src }
      const link = /^https?:\/\//.test(clean(x.link)) ? clean(x.link) : '', tag = link ? 'a' : 'div'
      tiles.push(`<${tag} class="lt2${x.full_tile ? ' badge' : ''}"${link ? ` href="${attr(link)}" target="_blank" rel="noopener"` : ''}><img src="${attr(src)}" alt="${attr(name)}" loading="lazy" decoding="async"><span>${esc(name)}</span></${tag}>`)
    }
    if (tiles.length) h = h.replace(/(<div class="lgrid2" id="lgrid">)([\s\S]*?)(<\/div><a class="lctabar")/, (m, a, b, z) => { const fill = '<div class="lt2 lfill" aria-hidden="true"></div>', now = tiles.join('') + fill.repeat((6 - (tiles.length % 6)) % 6); return dec(b) === dec(now) ? m : a + now + z })
    pages['index.html'] = h
  }
}

/* ---------- 9. phone and WhatsApp ---------- */
{
  const ph = digits(contact.phone), wn = digits(contact.whatsapp)
  const okP = ph.length >= 8 && ph !== OLD.num, okW = wn.length >= 8 && wn !== OLD.num, show = clean(contact.phone)
  if (contact.phone && ph.length < 8) warn('The phone number looks too short, so the old one was kept')
  if (contact.whatsapp && wn.length < 8) warn('The WhatsApp number looks too short, so the old one was kept')
  const sub = (h) => { if (okW) h = h.replaceAll(`wa.me/${OLD.num}`, `wa.me/${wn}`); if (okP) h = h.replaceAll(`tel:+${OLD.num}`, `tel:+${ph}`).replaceAll(`"telephone": "+${OLD.num}"`, `"telephone": "+${ph}"`).replaceAll(`"telephone":"+${OLD.num}"`, `"telephone":"+${ph}"`); if (ph.length >= 8 && show !== OLD.show) h = h.replaceAll(OLD.show, () => show); return h }
  for (const f in pages) pages[f] = sub(pages[f])
  xjs = sub(xjs)
}

/* ---------- write ---------- */
for (const [name, was, now] of [['fx.js', fx0, fx], ['x.js', xjs0, xjs]]) if (was !== now) {
  fs.writeFileSync(path.join(OUT, 'assets', name), now)
  for (const f in pages) pages[f] = pages[f].replace(new RegExp(`(assets/${rx(name)}\\?v=)([\\w-]+)`, 'g'), (m, a, v) => `${a}${v}-${sum(now)}`)
}
for (const [f, h] of Object.entries(pages)) {
  if (h.includes('\u0000')) throw new Error(`Unfinished card left in ${f}`)
  const o = path.join(OUT, f); fs.mkdirSync(path.dirname(o), { recursive: true }); fs.writeFileSync(o, h)
}
{
  const f = path.join(OUT, 'sitemap.xml'); let s = fs.readFileSync(f, 'utf8')
  for (const x of hidden) s = s.replace(`  <url><loc>${SITE}work/${x}/</loc></url>\n`, '')
  for (const p of seq.filter((p) => p.isNew)) s = s.replace('</urlset>', `  <url><loc>${SITE}work/${p.slug}/</loc></url>\n</urlset>`)
  fs.writeFileSync(f, s)
}
console.log(`Built ${Object.keys(pages).length} pages, ${seq.length} projects shown${warnings.length ? `, ${warnings.length} notes above` : ''}.`)
