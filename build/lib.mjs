// Small helpers shared by the build. No framework: the site stays plain HTML.
import fs from 'node:fs'
import path from 'node:path'

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', middot: '·', ndash: '–', mdash: '—', rarr: '→', nearr: '↗', times: '×', hellip: '…' }
export const dec = (s) => String(s).replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (NAMED[e] ?? m))
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export const attr = (s) => esc(s).replace(/"/g, '&quot;')
export const clean = (s) => String(s ?? '').replace(/\r\n?/g, '\n').trim()
export const strip = (h) => dec(String(h).replace(/<[^>]+>/g, ''))
// Arabic words inside English copy keep their own direction, as on the original pages.
export const rich = (s) => esc(s).replace(/[\u0600-\u06ff][\u0600-\u06ff\s]*[\u0600-\u06ff]/g, (m) => `<span lang="ar" dir="rtl">${m}</span>`)
export const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Replace what sits between `pre` and `post` only when its meaning differs from `value`,
 *  so untouched content always comes out byte for byte the same. */
export function setInner(html, pre, post, value, { all = false, encode = esc, read = strip } = {}) {
  if (value === undefined || value === null) return html
  const want = clean(value)
  const re = new RegExp(`(${pre})([\\s\\S]*?)(${post})`, all ? 'g' : '')
  return html.replace(re, (m, ...g) => {
    const named = g.length
    const before = g[0]
    // `pre` and `post` never contain capture groups of their own
    const inner = g[1], after = g[2]
    void named
    return clean(read(inner)) === want ? m : before + encode(want) + after
  })
}
export const setAttr = (html, pre, value, opt = {}) => setInner(html, pre, '"', value, { encode: attr, read: dec, ...opt })

export function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    e.isDirectory() ? walk(p, out) : out.push(p)
  }
  return out
}
export const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/** Paragraph text <-> HTML for the simple text blocks on service pages. */
export function proseToText(h) {
  const out = []
  for (const m of h.matchAll(/<p>([\s\S]*?)<\/p>|<(ol|ul)[^>]*>([\s\S]*?)<\/\2>/g)) {
    if (m[1] !== undefined) out.push(strip(m[1]))
    else out.push([...m[3].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x, i) => (m[2] === 'ol' ? `${i + 1}. ` : '- ') + strip(x[1])).join('\n'))
  }
  return out.join('\n\n')
}
export function textToProse(t) {
  return clean(t).split(/\n\s*\n/).map((b) => {
    const lines = b.split('\n').map((l) => l.trim()).filter(Boolean)
    const li = (re) => lines.map((l) => `<li>${rich(l.replace(re, ''))}</li>`).join('')
    if (lines.every((l) => /^\d+[.)]\s/.test(l))) return `<ol class="plain">${li(/^\d+[.)]\s+/)}</ol>`
    if (lines.every((l) => /^[-•]\s/.test(l))) return `<ul class="plain">${li(/^[-•]\s+/)}</ul>`
    return `<p>${rich(lines.join(' '))}</p>`
  }).join('')
}

/** Width and height of an MP4, read from its track header. */
export function mp4Size(file) {
  const b = fs.readFileSync(file)
  let best = null
  const scan = (s, e) => {
    while (s + 8 <= e) {
      let n = b.readUInt32BE(s); const t = b.toString('latin1', s + 4, s + 8); let h = 8
      if (n === 1) { n = Number(b.readBigUInt64BE(s + 8)); h = 16 }
      if (n === 0) n = e - s
      if (n < h) return
      if (t === 'moov' || t === 'trak') scan(s + h, Math.min(e, s + n))
      if (t === 'tkhd') {
        const o = s + n - 8, w = b.readUInt32BE(o) / 65536, k = b.readUInt32BE(o + 4) / 65536
        const m = o - 36, rot = Math.abs(b.readInt32BE(m + 4)) > 0 && b.readInt32BE(m) === 0
        if (w && k) best = rot ? [k, w] : [w, k]
      }
      s += n
    }
  }
  try { scan(0, b.length) } catch { /* unusual file: fall back to 16:9 */ }
  return best
}

/** YouTube, Vimeo or Google Drive link -> { id, embed, page } */
export function parseLink(u) {
  u = clean(u); if (!u) return null
  let m
  if ((m = u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/))) return { id: m[1], embed: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0`, page: `https://www.youtube.com/watch?v=${m[1]}`, tall: /\/shorts\//.test(u) }
  if ((m = u.match(/vimeo\.com\/(?:video\/|channels\/[\w-]+\/)?(\d+)(?:\/([0-9a-f]+)|.*[?&]h=([0-9a-f]+))?/))) { const h = m[2] || m[3]; return { id: m[1], embed: `https://player.vimeo.com/video/${m[1]}?autoplay=1${h ? `&h=${h}` : ''}`, page: `https://vimeo.com/${m[1]}${h ? `/${h}` : ''}` } }
  if ((m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{20,})/))) return { id: m[1], embed: `https://drive.google.com/file/d/${m[1]}/preview`, page: `https://drive.google.com/file/d/${m[1]}/view` }
  return null
}
