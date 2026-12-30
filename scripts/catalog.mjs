import { readFileSync, writeFileSync } from 'node:fs'
import { loadData } from './data.mjs'

const cell = value => String(value).replaceAll('|', '\\|').replaceAll('\n', ' ')
const link = (text, url) => `[${cell(text)}](<${url}>)`
const heading = title => `# ${title}

この表は編集用です。教材データを直した後、リポジトリのルートで \`npm run catalog\` を実行して更新します。

`
const row = fields => '| ' + fields.map(cell).join(' | ') + ' |\n'
const table = columns => row(columns) + row(columns.map(() => '---'))
const chapterHead = (d, c) => `\n## ${d.course(c.course).name}　${c.title}\n\n`

function evidenceMap(d) {
  let md = heading('背景解説と根拠の対応表')
  md +=
    '本文中の調査結果や文化の紹介に対応する箇所を示します。職場の具体例や提案、人物の体験・台詞はすべて教材独自のものです。資料の範囲・公表時期・調査期間・確認日は[出典台帳](../content/sources.json)、要点は[根拠台帳](../content/evidence.json)に記録しています。\n'
  for (const c of d.chapters) {
    md +=
      chapterHead(d, c) +
      link('本文　' + c.id, '../content/chapters/' + c.id + '.json') +
      '　' +
      c.sections.reduce((n, s) => n + [...s.body].length, 0) +
      '字（背景解説の本文）\n\n'
    md += table(['小見出し・場面', '出典・根拠ID', '参照箇所', '資料で確かめた内容'])
    const items = c.sections.map(s => [s.heading, s.evidence])
    for (const p of d.comic(c.id).panels) {
      if (p.evidence?.length) items.push([p.number + 'コマ目・' + p.place, p.evidence])
    }
    for (const [title, ids] of items) {
      if (!ids.length) md += row([title, '―', '―', '創作・教材内の案内・実務上の工夫'])
      for (const id of ids) {
        const e = d.claim(id)
        const s = d.source(e.source)
        md += row([title, link(s.id, s.url) + ' / ' + e.id, e.where, e.point])
      }
    }
  }
  md += '\n## 出典と対象\n\n' + table(['資料', '発行主体', '公表', '調査時期', '対象・性格', '確認日'])
  for (const s of d.sources)
    md += row([
      link(s.id + '　' + s.title, s.url),
      s.publisher,
      s.published,
      s.survey || '―',
      s.scope,
      s.checked,
    ])
  return md
}
function panelMap(d) {
  let md = heading('台本と漫画画像の対応表')
  const waiting = []
  let total = 0
  let body = ''
  for (const c of d.chapters) {
    body +=
      chapterHead(d, c) +
      link('台本・表情・生成用指示　' + c.id, '../content/comics/' + c.id + '.json') +
      '　目次には' +
      c.cover +
      'コマ目を使用。\n\n'
    body += table(['コマ', '場所', '場面', '話者順', '画像・状態'])
    for (const p of d.comic(c.id).panels) {
      total++
      const ready = p.status === 'ready'
      if (!ready) waiting.push(c.id + ' 第' + p.number + 'コマ')
      const voices = p.dialogue.map(l => d.speaker(c.id, l.by))
      body += row([
        p.number,
        p.place,
        p.scene,
        voices.join(' → '),
        ready ? link('完成 ' + p.number + '.webp', '../assets/' + p.image) : '制作待ち',
      ])
    }
  }
  md += `${d.chapters.length}章、全${total}コマのうち${total - waiting.length}コマ完成。制作待ちは${waiting.length ? waiting.join('、') : 'ありません'}。\n\n`
  md +=
    '画像のリンク先は配信用のWebPです。台本には各コマの画像パス、台詞、代替テキスト、表情、生成用指示を収録しています。回想や画面外からの声も「話者順」に含みます。[制作手順](manga-production.md)も参照してください。\n'
  return md + body
}
function characters(d) {
  let md = heading('人物設定表')
  md +=
    '東京の計測機器メーカーで働く架空の同僚です。各人の信仰、食事や家族の習慣は物語上の設定です。\n\n![主要人物の作画基準。上段左から青山、張、陳。下段左からミーラ、ジョエル、佐伯。](art/cast.webp)\n'
  for (const p of d.people) {
    md += `\n## ${p.name}（${p.reading}）\n\n` + table(['項目', '設定'])
    md += row(['ID・作画名', p.id + ' / ' + p.artName])
    md += row(['出身地', p.from]) + row(['職種・経験', p.job + '。' + p.experience])
    md += row(['日本での生活', p.japan]) + row(['家庭', p.home]) + row(['食事・宗教', p.diet])
    md += row(['外見・服装', p.appearance]) + row(['画像', link(p.reference, '../assets/' + p.portrait)])
    md += row([
      '登場する章',
      d.chapters
        .filter(c => c.cast.includes(p.id))
        .map(c => c.id)
        .join('、'),
    ])
  }
  return md
}

export function catalog(d) {
  return new Map([
    ['docs/evidence-map.md', evidenceMap(d)],
    ['docs/panel-map.md', panelMap(d)],
    ['docs/characters.md', characters(d)],
  ])
}
export function checkCatalog(d) {
  for (const [path, md] of catalog(d)) {
    if (readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== md)
      throw Error(path + ' が古くなっています。npm run catalog で更新してください。')
  }
}
if (import.meta.main) {
  const data = loadData()
  if (process.argv.includes('--check')) checkCatalog(data)
  else
    for (const [path, md] of catalog(data)) {
      writeFileSync(path, md)
      console.log('更新', path)
    }
}
