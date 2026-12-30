import { icon } from './icons.mjs'

export const esc = s =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export const route = {
  home: 'index.html',
  about: 'about.html',
  countries: 'countries.html',
  themes: 'themes.html',
  course: id => `countries/${id}.html`,
  chapter: id => `chapters/${id}.html`,
  theme: id => `themes/${id}.html`,
  browse: (themeId, countryId) => {
    if (!countryId) return themeId ? route.theme(themeId) : route.themes
    const path = `themes/countries/${countryId}`
    return themeId ? `${path}/${themeId}.html` : `${path}.html`
  },
}
export const paint = c => 'tone-' + (c.color || 'blue')
export const sectionTitle = (symbol, text) =>
  `<h2 class="section-title">${icon(symbol)}${esc(text)}</h2>`
export const numberLabel = (data, c) => `第${data.forCourse(c.course).indexOf(c) + 1}章`
export const badge = (data, c) => {
  const group = data.course(c.course)
  return esc(group.name) + (group.kind === 'intro' ? '' : `　${numberLabel(data, c)}`)
}

// Relative paths also let the extracted site open directly from disk.
export function layout(data, file, base, current) {
  const { site } = data
  const prefix = base || '../'.repeat(file.split('/').length - 1) || './'
  const url = p => esc(prefix + p)
  const image = (src, alt, width, height, loading = 'lazy', cls = '') =>
    `<img class="${cls}" src="${url('assets/' + src)}" width="${width}" height="${height}" alt="${esc(alt)}" loading="${loading}" decoding="async">`
  const portrait = (id, eager = false) =>
    image(data.person(id).portrait, '', 240, 240, eager ? 'eager' : 'lazy', 'portrait')
  const navLink = (path, name, section, symbol = '', compact = '') =>
    `<a href="${url(path)}"${current === section ? ' aria-current="' + (file === path ? 'page' : 'location') + '"' : ''}>${symbol ? icon(symbol) : ''}${compact ? `<span class="wide-label">${esc(name)}</span><span class="compact-label">${esc(compact)}</span>` : esc(name)}</a>`
  const menu = [
    navLink(route.home, 'トップ', 'home'),
    navLink(route.countries, '国から探す', 'countries', 'globe', '国別'),
    navLink(route.themes, 'テーマから探す', 'themes', 'grid', 'テーマ別'),
    navLink(route.about + '#people', '登場人物', 'people', 'talk'),
    navLink(route.about, 'この教材について', 'about', 'info', '教材案内'),
  ].join('')
  const brand = `<a class="brand" href="${url(route.home)}" aria-label="${esc(site.title)} トップ">${image('icon.svg', '', 64, 64, 'eager')}<span>${site.nameParts.map(s => `<span class="word">${esc(s)}</span>`).join('')}</span></a>`
  const crumb = items =>
    `<nav class="crumb" aria-label="パンくず"><a href="${url(route.home)}">トップ</a>${items.map(([label, path]) => icon('next') + (path ? `<a href="${url(path)}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`)).join('')}</nav>`
  const page = (title, description, markup, cls = '') => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(description)}">
<meta name="referrer" content="no-referrer">
<title>${title ? esc(title) + ' ｜ ' : ''}${esc(site.title)}</title>
<link rel="icon" href="${url('assets/icon.svg')}" type="image/svg+xml">
<link rel="stylesheet" href="${url('assets/style.css')}">
</head>
<body id="top" class="${cls}">
<a class="skip" href="#main">本文へ移動</a>
<header class="mast"><div class="wrap bar">${brand}<nav aria-label="メインメニュー">${menu}</nav></div></header>
<main id="main" tabindex="-1">${markup}</main>
<footer><div class="wrap foot">${brand}<a href="${url(route.about)}">この教材について</a><a href="#top" class="to-top">${icon('up')}ページ上部へ</a></div></footer>
</body>
</html>`
  const chapterLink = (c, showCourse = true, eager = false) => {
    const group = data.course(c.course)
    const cover = data.comic(c.id).panels[c.cover - 1]
    return `<a class="chapter-link ${paint(group)}" href="${url(route.chapter(c.id))}">
    ${cover.status === 'ready' ? image(cover.image, '', 756, 504, eager ? 'eager' : 'lazy') : icon('book')}
    <span class="chapter-label"><small>${showCourse ? badge(data, c) : numberLabel(data, c)}</small><strong>${esc(c.title)}</strong>
    <span>${esc(c.summary)}</span></span>${icon('next')}</a>`
  }
  return { page, url, image, portrait, crumb, chapterLink }
}
