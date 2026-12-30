import { icon } from './icons.mjs'
import { route, layout, esc, paint, sectionTitle, badge, numberLabel } from './layout.mjs'

function references(data, c) {
  const items = [...c.sections, ...data.comic(c.id).panels]
  const claims = [...new Set(items.flatMap(s => s.evidence || []))].map(data.claim)
  const list = [...new Set(claims.map(e => e.source))]
  const external = (url, label, lang) =>
    `<a href="${esc(url)}"${lang ? ` lang="${esc(lang)}"` : ''}>${esc(label)}${icon('ext')}</a>`
  return list
    .map(data.source)
    .map((s, index) => {
      const description = `reference-${index + 1}`
      const points = claims.filter(e => e.source === s.id)
      return `<li>
      <div class="ref-title" id="${description}">${external(s.url, s.title, s.titleLang)}</div><p>${esc(s.publisher)}</p>
      <details><summary aria-describedby="${description}">参照箇所と対象を見る${icon('down')}</summary>
        <dl>
          <dt>公表</dt><dd>${esc(s.published)}</dd>
          ${s.survey ? `<dt>調査期間</dt><dd>${esc(s.survey)}</dd>` : ''}
          <dt>対象・性格</dt><dd>${esc(s.scope)}</dd>
          <dt>参照箇所</dt><dd>${points.map(e => `<p>${esc(e.where)}　${esc(e.point)}</p>`).join('')}</dd>
          <dt>確認日</dt><dd>${esc(s.checked.replace('-', '年').replace('-', '月'))}日</dd>
        </dl>
        ${s.links.map(([text, url]) => external(url, text)).join('')}
      </details>
    </li>`
    })
    .join('')
}

export function chapterPage(data, c, base) {
  const course = data.course(c.course)
  const isIntro = course.kind === 'intro'
  const { page, url, image, portrait, crumb, chapterLink } = layout(
    data,
    route.chapter(c.id),
    base,
    isIntro ? 'home' : 'countries'
  )
  const panels = data.comic(c.id).panels
  const chapterTitle = badge(data, c)
  const chapters = data.forCourse(c.course)
  const index = chapters.indexOf(c)
  const contents = route.course(course.id)
  const countryIndex = `<a class="end" href="${url(route.countries)}">${icon('globe')}国から探す</a>`
  const neighbor = (other, rel) => {
    const prev = rel === 'prev'
    return `<a rel="${rel}" href="${url(route.chapter(other.id))}">
      ${prev ? icon('left') : ''}
      <span><small>${prev ? '前の章' : '次の章'}　${badge(data, other)}</small><strong>${esc(other.title)}</strong></span>
      ${prev ? '' : icon('arrow')}</a>`
  }
  const paging = isIntro
    ? countryIndex + `<a class="end" href="${url(route.themes)}">${icon('grid')}テーマから探す</a>`
    : (index > 0
        ? neighbor(chapters[index - 1], 'prev')
        : `<a class="end" href="${url(contents)}">${icon('list')}${esc(course.name)}の目次へ</a>`) +
      (index + 1 < chapters.length
        ? neighbor(chapters[index + 1], 'next')
        : `<a class="end" href="${url(route.countries)}">ほかの国を探す${icon('arrow')}</a>`)
  const returns = isIntro
    ? ''
    : `<nav class="return" aria-label="目次への移動">
        ${index > 0 ? `<a href="${url(contents)}">${icon('list')}${esc(course.name)}の目次へ</a>` : ''}
        <a href="${url(route.browse(null, course.id))}">${icon('grid')}${esc(course.name)}のテーマ一覧へ</a>
      </nav>`
  const line = ({ by, text }) =>
    `<p><b>${esc(data.speaker(c.id, by))}</b><span>${esc(text)}</span></p>`
  const panel = p => `<li class="panel">
    <div class="frame">
    ${p.status === 'ready' ? image(p.image, p.alt, 756, 504, p.number <= 2 ? 'eager' : 'lazy') : `<p>作画準備中　${esc(p.scene)}</p>`}
    <span class="number">${p.number}</span></div>
    <div class="dialog"><p class="place">${esc(p.place)}</p>${p.dialogue.map(line).join('')}</div>
  </li>`
  const transcript = panels
    .map(
      p =>
        `<li><strong>${p.number}　${esc(p.place)}</strong><p>${esc(p.scene)}</p>${p.dialogue.map(line).join('')}</li>`
    )
    .join('')
  const nav = `<nav aria-label="章内の移動" class="anchors"><a href="#comic">${icon('book')}漫画</a><a href="#background">背景解説</a><a href="#work">職場とのつながり</a><a href="#sources">参考資料</a></nav>`
  return page(
    c.title,
    c.summary,
    `<article class="wrap reader ${paint(course)}">
    ${crumb(isIntro ? [[course.name]] : [['国から探す', route.countries], [course.name, contents], [numberLabel(data, c)]])}
    <header class="reader-head">
      <div class="eyebrow"><strong>${chapterTitle}</strong>${c.themes
        .map(data.theme)
        .map(t => `<a href="${url(route.theme(t.id))}">${esc(t.name)}</a>`)
        .join('')}</div>
      <h1>${esc(c.title)}</h1><p class="lead">${esc(c.intro)}</p>
      <ul class="players" aria-label="この章の登場人物">${c.cast
        .map(data.person)
        .map(
          p =>
            `<li>${portrait(p.id, true)}<span>${esc(p.short)}<small>${esc(p.from)}</small></span></li>`
        )
        .join('')}</ul>
      ${isIntro ? '<p class="small">この教材の登場人物・職場・会話はすべて創作です。</p>' : ''}
    </header>
    ${nav}
    <section id="comic" aria-label="漫画">
      <p class="direction">左から右へ、番号順にお読みください。</p>
      <details class="transcript">
        <summary>${icon('text')}会話をテキストで読む${icon('down')}</summary>
        <ol>${transcript}</ol>
      </details>
      <ol class="panels">${panels.map(panel).join('')}</ol>
    </section>
    <div class="prose">
      <section id="background">${sectionTitle('book', '背景解説')}
      ${c.sections.map(s => `<h3>${esc(s.heading)}</h3><p>${esc(s.body)}</p>`).join('')}</section>
      <section id="work" class="tips">${sectionTitle('talk', '職場とのつながり')}
      <ul>${c.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>
      <section id="related">${sectionTitle('notes', '関連する章')}<div class="chapter-list">${c.related
        .map(data.chapter)
        .map(ch => chapterLink(ch))
        .join('')}</div></section>
      <section id="sources">${sectionTitle('book', '参考資料')}<p class="small">登場人物や会話、職場の事例は教材のための創作です。資料中の発言の引用ではありません。</p>
      <ul class="references">${references(data, c)}</ul></section>
    </div>
    <nav class="paging" aria-label="${isIntro ? '読みたい章を探す' : '前後の章'}">${paging}</nav>
    ${returns}
  </article>`,
    'chapter'
  )
}
