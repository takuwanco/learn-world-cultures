import { copyFileSync, mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { dirname, join } from 'node:path'
import { loadData, validateBase } from './data.mjs'
import { validate } from './validate.mjs'
import { route } from '../templates/layout.mjs'
import { chapterPage } from '../templates/chapter.mjs'
import { homePage, aboutPage, countriesPage, countryPage } from '../templates/catalog.mjs'
import { matchingChapters, themesPage } from '../templates/themes.mjs'

export function pages(d, base) {
  const result = new Map()
  function add(path, page) {
    assert(!result.has(path), path)
    result.set(path, page)
  }
  add(route.home, homePage(d, base))
  add(route.about, aboutPage(d, base))
  add(route.countries, countriesPage(d, base))
  for (const k of d.countries) add(route.course(k.id), countryPage(d, k, base))
  for (const country of [null, ...d.countries]) {
    for (const theme of [null, ...d.themes]) {
      if (!matchingChapters(d, theme, country).length) continue
      add(route.browse(theme?.id, country?.id), themesPage(d, theme, base, country))
    }
  }
  for (const c of d.chapters) add(route.chapter(c.id), chapterPage(d, c, base))
  return result
}

export function checkLinks(html, assets, base) {
  const root = new URL(base || '/test-subfolder/', 'https://local.invalid')
  const links = new Map()
  const anchors = new Map()
  for (const [file, page] of html) {
    const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
    assert.equal(new Set(ids).size, ids.length, '重複したアンカー ' + file)
    anchors.set(file, new Set(ids))
    for (const [, refs] of page.matchAll(/\saria-(?:describedby|labelledby)="([^"]+)"/g)) {
      for (const id of refs.split(/\s+/)) assert(anchors.get(file).has(id), file + ' #' + id)
    }
  }
  for (const [file, page] of html) {
    links.set(file, [])
    assert(
      !/<script\b|<iframe\b|\b(?:localStorage|sessionStorage|indexedDB|sendBeacon|serviceWorker|document\.cookie|undefined)\b/i.test(
        page
      ),
      file
    )
    assert.equal((page.match(/<h1\b/g) || []).length, 1, file)
    for (const [tag] of page.matchAll(/<img\b[^>]+>/g)) {
      for (const k of ['width', 'height', 'alt', 'loading', 'src'])
        assert(tag.includes(' ' + k + '='), tag)
    }
    for (const [, attr, href] of page.matchAll(/\b(href|src)="([^"]+)"/g)) {
      if (href.startsWith('https://') && attr === 'href') continue
      const target = new URL(href, new URL(file, root))
      const path = target.pathname.slice(root.pathname.length)
      const msg = file + ' → ' + href
      assert(target.origin === root.origin && target.pathname.startsWith(root.pathname), msg)
      assert(assets.has(path) || html.has(path), msg)
      if (target.hash) assert(anchors.get(path)?.has(target.hash.slice(1)), msg)
      if (html.has(path)) links.get(file).push(path)
    }
  }
  const reachable = new Set([route.home])
  for (const file of reachable) for (const target of links.get(file)) reachable.add(target)
  assert.deepEqual(
    [...html.keys()].filter(file => !reachable.has(file)),
    [],
    'トップから到達できないページ'
  )
}

export function build(data, { base = '', out = 'dist', strict = true } = {}) {
  assert(['dist', 'stage'].includes(out))
  validateBase(base)
  const { assetList, panels, missing } = validate(data, { strict })
  const html = pages(data, base)
  const assets = new Set([...assetList].map(a => 'assets/' + a))
  checkLinks(html, assets, base)
  rmSync(out, { recursive: true, force: true })
  for (const asset of assets) {
    mkdirSync(join(out, dirname(asset)), { recursive: true })
    copyFileSync(asset, join(out, asset))
  }
  for (const [path, page] of html) {
    mkdirSync(join(out, dirname(path)), { recursive: true })
    writeFileSync(join(out, path), page + '\n')
  }
  const written = readdirSync(out, { recursive: true, withFileTypes: true })
    .filter(e => !e.isDirectory())
    .map(e =>
      join(e.parentPath, e.name)
        .slice(out.length + 1)
        .replaceAll('\\', '/')
    )
  assert.deepEqual(written.sort(), [...assets, ...html.keys()].sort())
  for (const [path, page] of html) assert.equal(readFileSync(join(out, path), 'utf8'), page + '\n')
  console.log(
    `${out}/ — ${html.size} pages, ${data.chapters.length} chapters, ${panels - missing.length}/${panels} panels, ${assets.size} assets (${base || 'relative'})`
  )
  if (missing.length) console.warn('作画準備中', missing.join(' '))
}
if (import.meta.main) {
  const draft = process.argv.includes('--draft')
  build(loadData(), {
    base: process.env.BASE_PATH || '',
    out: draft ? 'stage' : 'dist',
    strict: !draft,
  })
}
