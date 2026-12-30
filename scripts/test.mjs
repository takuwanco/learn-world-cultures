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
  for (const [i, c] of data.chapters.entries()) {
    const page = html.get(route.chapter(c.id))
    for (const [rel, neighbor] of [
      ['prev', data.chapters[i - 1]],
      ['next', data.chapters[i + 1]],
    ]) {
      const target = page.match(new RegExp('rel="' + rel + '" href="([^"]+)"'))?.[1]
      assert.equal(target, neighbor ? prefix + route.chapter(neighbor.id) : undefined, c.id + ' ' + rel)
    }
    for (const id of c.themes) {
      assert(
        html.get(route.theme(id)).includes('href="' + prefix + route.chapter(c.id) + '"'),
        id + ' → ' + c.id
      )
    }
    const country = data.course(c.course)
    if (country.kind === 'country') {
      assert(html.get(route.course(country.id)).includes('href="' + prefix + route.chapter(c.id) + '"'))
    }
  }
  for (const [name, markup] of html) {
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
