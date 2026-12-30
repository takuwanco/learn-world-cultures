import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { loadData } from './data.mjs'
import { validate } from './validate.mjs'
import { checkLinks, pages } from './build.mjs'
import { checkCatalog } from './catalog.mjs'
import { route } from '../templates/layout.mjs'

const data = loadData()
const strict = !process.argv.includes('--draft')
const { assetList, panels, missing } = validate(data, { strict })
const assets = new Set([...assetList].map(p => 'assets/' + p))
const mandatory = {
  common: ['common-01'],
  china: ['china-01', 'china-02', 'china-03', 'china-04', 'china-05', 'china-06'],
  india: ['india-01', 'india-02', 'india-03', 'india-04', 'india-05', 'india-06'],
}
for (const [course, ids] of Object.entries(mandatory)) {
  for (const id of ids) assert.equal(data.chapter(id).course, course, id)
}
assert.equal(data.intro, data.chapters[0])
const urls = new Set(data.sources.flatMap(s => [s.url, ...s.links.map(l => l[1])]))
for (const base of ['', '/', '/learn-world-cultures/']) {
  const html = pages(data, base)
  checkLinks(html, assets, base)
  const prefix = base || '../'
  for (const c of data.chapters) {
    const siblings = data.forCourse(c.course)
    const i = siblings.indexOf(c)
    const page = html.get(route.chapter(c.id))
    for (const [rel, neighbor] of [
      ['prev', siblings[i - 1]],
      ['next', siblings[i + 1]],
    ]) {
      const target = page.match(new RegExp('rel="' + rel + '" href="([^"]+)"'))?.[1]
      assert.equal(
        target,
        neighbor ? prefix + route.chapter(neighbor.id) : undefined,
        c.id + ' ' + rel
      )
    }
    const paging = page.match(/<nav class="paging"[^>]*>(.*?)<\/nav>/s)[1]
    if (c === data.intro || i === siblings.length - 1) {
      assert(paging.includes('href="' + prefix + route.countries + '"'), c.id)
    }
    if (!i) {
      const first = c === data.intro ? route.themes : route.course(c.course)
      assert(paging.includes('href="' + prefix + first + '"'), c.id)
    }
    for (const id of c.themes) {
      assert(
        html.get(route.theme(id)).includes('href="' + prefix + route.chapter(c.id) + '"'),
        id + ' → ' + c.id
      )
    }
    const country = data.course(c.course)
    if (country.kind === 'country') {
      assert(
        html.get(route.course(country.id)).includes('href="' + prefix + route.chapter(c.id) + '"')
      )
    }
  }
  const root = new URL(base || '/test-subfolder/', 'https://local.invalid')
  const targets = (file, markup, pattern) =>
    Array.from(markup.matchAll(pattern), m => new URL(m[1], new URL(file, root)).href)
  const courses = data.countries.map(c => new URL(route.course(c.id), root).href)
  for (const file of [route.home, route.countries]) {
    assert.deepEqual(
      targets(file, html.get(file), /href="([^"]*countries\/[^"]+\.html)"/g),
      courses,
      file
    )
  }
  const cast = html.get(route.about)
  for (const p of data.people)
    assert.equal(cast.split('assets/' + p.portrait + '"').length, 2, p.id)
  const countries = [null, ...data.countries]
  const themes = [null, ...data.themes]
  for (const country of countries) {
    for (const theme of themes) {
      const file = route.browse(theme?.id, country?.id)
      const chapters = data.chapters.filter(
        c => (!country || c.course === country.id) && (!theme || c.themes.includes(theme.id))
      )
      assert.equal(html.has(file), chapters.length > 0, file)
      if (!chapters.length) continue
      const page = html.get(file)
      for (const [name, options] of [
        ['filters', themes.map(t => route.browse(t?.id, country?.id))],
        ['country-filters', countries.map(c => route.browse(theme?.id, c?.id))],
      ]) {
        const nav = page.match(
          new RegExp('<nav class="' + name + '[^"]*"[^>]*>(.*?)</nav>', 's')
        )[1]
        assert.deepEqual(
          targets(file, nav, /href="([^"]+)"/g),
          options.filter(path => html.has(path)).map(path => new URL(path, root).href),
          file + ' ' + name
        )
        assert.deepEqual(
          targets(file, nav, /href="([^"]+)" aria-current="page"/g),
          [new URL(file, root).href],
          file + ' ' + name
        )
      }
      assert.equal(page.includes('class="reset-filters"'), !!(country || theme), file)
      assert(page.includes('全' + chapters.length + '章'), file)
      assert.deepEqual(
        targets(file, page, /class="chapter-link [^"]+" href="([^"]+)"/g),
        chapters.map(c => new URL(route.chapter(c.id), root).href),
        file
      )
    }
  }
  for (const [name, markup] of html) {
    const menu = markup.match(/<nav aria-label="メインメニュー">(.*?)<\/nav>/s)[1]
    assert.deepEqual(
      targets(name, menu, /href="([^"]+)"/g),
      [route.home, route.countries, route.themes, route.about + '#people', route.about].map(
        path => new URL(path, root).href
      ),
      name
    )
    for (const [, href] of markup.matchAll(/href="(https:\/\/[^"]+)"/g)) {
      assert(urls.has(href.replaceAll('&amp;', '&')), name + ' 未登録のリンク ' + href)
    }
    assert(
      !/\bon[a-z]+\s*=|(?:src|href)="(?:data:|javascript:)|file:\/\/|\/workspace\/|作画指示|\bprompt\b/i.test(
        markup
      ),
      name
    )
  }
  console.log(`配置 ${base || '相対パス'}　${html.size}ページのリンクと移動先を確認`)
}
for (const path of ['assets/style.css', 'assets/icon.svg']) {
  assert(
    !/@import|url\s*\(|<script\b|<foreignObject\b|\son[a-z]+\s*=/i.test(readFileSync(path, 'utf8')),
    path
  )
}
checkCatalog(data)
console.log(
  `${data.chapters.length}章　作画 ${panels - missing.length}/${panels}　出典 ${data.sources.length}件　対応表は最新です`
)
