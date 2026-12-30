import { strict as assert } from 'node:assert'
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

function unique(list, label) {
  assert.equal(new Set(list).size, list.length, `重複: ${label}`)
}
function filled(record, keys) {
  for (const k of keys)
    assert(
      typeof record[k] === 'string' && record[k].trim(),
      `${record.id || record.number || '項目'}: ${k} が空です`
    )
}
function https(s) {
  const url = new URL(s)
  assert(
    url.protocol === 'https:' && !url.username && !url.password,
    '資格情報を含まないHTTPSのURLを指定してください'
  )
}
const validId = s => assert(/^[a-zA-Z0-9][a-zA-Z0-9.-]*$/.test(s), `不正なID: ${s}`)

// All reader images have fixed dimensions. Check the encoded WebP size as well as file existence.
function webp(src, width, height) {
  assert(/^(?:people|comics|illustrations)\/[a-z0-9/-]+\.webp$/.test(src), src)
  const path = join('assets', src)
  assert(lstatSync(path).isFile(), path)
  const b = readFileSync(path)
  assert.equal(b.toString('ascii', 0, 4), 'RIFF', src)
  assert.equal(b.toString('ascii', 8, 12), 'WEBP', src)
  assert.equal(b.readUInt32LE(4) + 8, b.length, src)
  const type = b.toString('ascii', 12, 16)
  let size
  if (type === 'VP8 ') size = [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383]
  else if (type === 'VP8X') size = [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
  else if (type === 'VP8L')
    size = [1 + (b.readUInt32LE(21) & 16383), 1 + ((b.readUInt32LE(21) >> 14) & 16383)]
  assert.deepEqual(size, [width, height], `画像寸法: ${src}`)
}

export function validate(d, { strict = true } = {}) {
  filled(d.site, ['id', 'title', 'series', 'intro', 'coverAlt'])
  assert(d.site.nameParts.length && d.site.nameParts.every(x => x.trim()))
  assert.equal(d.site.title, d.site.series + ' ' + d.site.nameParts.join(''))
  for (const set of [d.courses, d.themes, d.people, d.chapters]) {
    for (const item of set) assert(/^[a-z][a-z0-9-]*$/.test(item.id), item.id)
  }
  for (const set of [d.courses, d.themes, d.people, d.chapters, d.sources, d.claims]) {
    unique(
      set.map(x => x.id),
      'ID'
    )
    set.forEach(x => validId(x.id))
  }
  const assetList = new Set(['style.css', 'icon.svg'])
  function asset(path, w, h) {
    webp(path, w, h)
    assetList.add(path)
  }
  asset('illustrations/cover.webp', 1536, 1024)
  assert.equal(d.courses.filter(c => c.kind === 'intro').length, 1)
  assert(d.intro && d.countries.length, '共通導入・国別コースが必要です')
  unique(
    d.courses.map(c => c.order),
    'コースの表示順'
  )
  for (const c of d.courses) {
    filled(c, ['name', 'intro'])
    assert(!['home', 'themes', 'about'].includes(c.id), 'メニュー名との重複: ' + c.id)
    assert(['country', 'intro'].includes(c.kind))
    assert(Number.isInteger(c.order))
    const members = d.forCourse(c.id)
    assert.deepEqual(
      members.map(m => m.id),
      c.chapters,
      `章の並びまたは所属: ${c.id}`
    )
    unique(
      members.map(m => m.order),
      c.id + ' の表示順'
    )
    unique(c.people, c.name)
    c.people.forEach(d.person)
    if (c.kind === 'intro') assert.equal(members.length, 1)
    else {
      filled(c, ['art', 'alt', 'summary', 'color'])
      assert(['red', 'teal', 'blue'].includes(c.color), c.color)
      assert(c.people.length && members.length, c.name)
      asset(c.art, 1240, 620)
    }
  }
  for (const p of d.people) {
    filled(p, [
      'name',
      'short',
      'reading',
      'job',
      'from',
      'experience',
      'japan',
      'home',
      'diet',
      'appearance',
      'artName',
      'reference',
      'tagline',
    ])
    asset(p.portrait, 240, 240)
  }
  for (const t of d.themes) {
    filled(t, ['name', 'summary', 'icon'])
    assert(d.forTheme(t.id).length, `使われていないテーマ: ${t.name}`)
  }
  for (const s of d.sources) {
    filled(s, ['title', 'publisher', 'url', 'published', 'scope', 'locator', 'checked'])
    assert(/^\d{4}-\d\d-\d\d$/.test(s.checked) && !isNaN(Date.parse(s.checked)))
    https(s.url)
    if (s.titleLang) assert.equal(Intl.getCanonicalLocales(s.titleLang)[0], s.titleLang, s.id)
    assert(s.survey === null || (typeof s.survey === 'string' && s.survey.trim()), s.id)
    s.links.forEach(([name, url]) => {
      assert(name.trim(), s.id)
      https(url)
    })
  }
  for (const e of d.claims) {
    d.source(e.source)
    filled(e, ['point', 'where'])
  }
  const ids = d.chapters.map(c => c.id).sort()
  for (const dir of ['chapters', 'comics']) {
    const files = readdirSync('content/' + dir)
      .filter(f => f.endsWith('.json'))
      .sort()
    assert.deepEqual(
      files,
      ids.map(id => id + '.json'),
      dir
    )
    for (const file of files) {
      const record = JSON.parse(readFileSync('content/' + dir + '/' + file, 'utf8'))
      assert.equal((dir === 'comics' ? record.chapter : record.id) + '.json', file)
    }
  }
  const missing = []
  let panels = 0
  for (const c of d.chapters) {
    d.course(c.course)
    filled(c, ['title', 'intro', 'summary'])
    assert(Number.isInteger(c.order), c.id)
    for (const prop of ['themes', 'cast', 'related']) {
      assert(c[prop].length, c.id + ' ' + prop)
      unique(c[prop], c.id + ' ' + prop)
    }
    c.themes.forEach(d.theme)
    c.cast.forEach(d.person)
    c.related.forEach(d.chapter)
    assert(!c.related.includes(c.id))
    assert(c.tips.length >= 2 && c.tips.length <= 3 && c.tips.every(t => t.trim()), c.id)
    assert(c.sections.flatMap(s => s.evidence).length, `根拠不足: ${c.id}`)
    for (const s of c.sections) {
      unique(s.evidence, c.id + ' の参照先')
      filled(s, ['heading', 'body'])
      s.evidence.forEach(d.claim)
    }
    const { panels: strip, guests = [] } = d.comic(c.id)
    unique(guests, c.id + ' のゲスト')
    for (const guest of guests) {
      assert(guest.trim() && !d.people.some(person => person.id === guest), guest)
      assert(
        strip.some(p => p.dialogue.some(l => l.by === guest)),
        '発言のないゲスト: ' + guest
      )
    }
    assert(
      strip.length >= 6 && strip.length <= 10 && Number.isInteger(c.cover) && strip[c.cover - 1],
      c.id
    )
    for (const [i, p] of strip.entries()) {
      panels++
      const where = c.id + '#' + p.number
      assert.equal(p.number, i + 1, where)
      filled(p, ['place', 'scene', 'expression', 'alt', 'prompt', 'image'])
      if (p.evidence) {
        unique(p.evidence, where)
        p.evidence.forEach(d.claim)
      }
      assert.equal(p.image, `comics/${c.id}/${p.number}.webp`)
      assert(p.dialogue.length, where)
      for (const line of p.dialogue) {
        filled(line, ['by', 'text'])
        if (!guests.includes(line.by)) {
          d.person(line.by)
          assert(c.cast.includes(line.by), `登場人物欄にない話者: ${where} ${line.by}`)
        }
      }
      if (p.status === 'pending') missing.push(where)
      else {
        assert.equal(p.status, 'ready', where)
        asset(p.image, 756, 504)
      }
    }
  }
  if (strict) assert.deepEqual(missing, [], '作画未完了のコマがあります')
  return { assetList, panels, missing }
}
