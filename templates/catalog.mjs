import { icon } from './icons.mjs'
import { route, esc, paint, layout, sectionTitle } from './layout.mjs'

function themeGrid(data, ctx) {
  return `<div class="theme-grid">${data.themes
    .map(
      t => `<a href="${ctx.url(route.theme(t.id))}">
    <span class="topic-icon">${icon(t.icon)}</span>
    <span><strong>${esc(t.name)}</strong><small>${data.forTheme(t.id).length}章</small></span>
    ${icon('next')}</a>`
    )
    .join('')}</div>`
}
// A short index keeps every country one click away as the collection grows.
function countryGrid(data, { url, image }) {
  if (data.countries.length > 2) {
    return `<div class="quick-countries">${data.countries
      .map(
        country =>
          `<a class="quick-country ${paint(country)}" href="${url(route.course(country.id))}">
        ${image(country.art, '', 1240, 620)}
        <span><strong>${esc(country.name)}</strong><small>全${country.chapters.length}章</small></span>
        ${icon('next')}
      </a>`
      )
      .join('')}</div>`
  }
  return `<div class="country-grid">${data.countries
    .map(
      country => `<a class="country-card ${paint(country)}" href="${url(route.course(country.id))}">
    ${image(country.art, '', 1240, 620, 'lazy', 'country-scene')}
    <div class="country-content">
      <div class="country-name"><h3>${esc(country.name)}</h3><small>全${country.chapters.length}章</small></div>
      <p>${esc(country.summary)}</p>
      <span class="go-link">目次を見る ${icon('arrow')}</span>
    </div>
  </a>`
    )
    .join('')}</div>`
}
function personCards(people, { portrait }, heading = 'h3') {
  return `<div class="person-cards">${people
    .map(
      p => `<div class="person">
    ${portrait(p.id)}
    <div><${heading}>${esc(p.name)}</${heading}>${p.name.replaceAll('・', ' ') === p.reading ? '' : `<small>${esc(p.reading)}</small>`}<p>${esc(p.from)}出身<br>${esc(p.job)}</p></div>
    <p>${esc(p.tagline)}</p>
  </div>`
    )
    .join('')}</div>`
}
export function homePage(data, base) {
  const ctx = layout(data, route.home, base, 'home')
  const { page, url, image } = ctx
  const { site, intro } = data
  return page(
    '',
    site.intro,
    `
    <div class="wrap">
      <section class="hero">
        <div class="hero-text">
          <h1><span class="overline">${esc(site.series)}</span><span class="display">${site.nameParts
            .slice(0, -1)
            .map(s => `<span class="word">${esc(s)}</span>`)
            .join('')}<br><span class="underline">${esc(site.nameParts.at(-1))}</span></span></h1>
          <p>${esc(site.intro).replace('。', '。<br class="wide-break">')}</p>
          <a class="button" href="${url(route.chapter(intro.id))}">${icon('book')}共通導入を読む${icon('arrow')}</a>
        </div>
        <div class="hero-art">${image('illustrations/cover.webp', site.coverAlt, 1536, 1024, 'eager')}</div>
      </section>
      <section id="countries" class="shelf">
        <div class="shelf-top">${sectionTitle('globe', '国から探す')}<a class="go-link" href="${url(route.countries)}">国の一覧を見る ${icon('arrow')}</a></div>
        ${countryGrid(data, ctx)}
      </section>
      <section class="shelf">
        <div class="shelf-top">${sectionTitle('grid', 'テーマから探す')}<a class="go-link" href="${url(route.themes)}">全章を見る ${icon('arrow')}</a></div>
        ${themeGrid(data, ctx)}
      </section>
      <section class="guide">
        <div>
          ${sectionTitle('book', 'この教材の読み方')}
          <p>初めての方は共通導入で職場の仲間に出会えます。国別の目次で順番に読んだり、気になるテーマから一話を選んだりしてみてください。漫画のあとに、背景解説と職場で試せる工夫が続きます。</p>
          <a class="go-link" href="${url(route.about)}">登場人物と教材について ${icon('arrow')}</a>
        </div>
        <div class="cast-strip" aria-hidden="true">${data.people
          .slice(0, 6)
          .map(p => ctx.portrait(p.id))
          .join('')}</div>
      </section>
    </div>`,
    'home'
  )
}

export function countriesPage(data, base) {
  const { page, url, crumb, image, portrait } = layout(data, route.countries, base, 'countries')
  const title = '国から探す'
  const intro = '気になる国の目次から、読みたい一話を選べます。'
  const cards = data.countries
    .map((country, i) => {
      const people = country.people.slice(0, 3).map(data.person)
      return `<a class="country-tile ${paint(country)}" href="${url(route.course(country.id))}">
      ${image(country.art, '', 1240, 620, i < 2 ? 'eager' : 'lazy', 'tile-art')}
      <div class="tile-body">
        <div class="country-name"><h2>${esc(country.name)}</h2><small>全${country.chapters.length}章</small></div>
        <p>${esc(country.summary)}</p>
        <div class="tile-foot">
          <span class="tile-people">${people.map(p => `<span>${portrait(p.id)}${esc(p.short)}</span>`).join('')}</span>
          <span class="go-link">目次を見る ${icon('arrow')}</span>
        </div>
      </div>
    </a>`
    })
    .join('')
  return page(
    title,
    intro,
    `<div class="wrap directory">
    ${crumb([[title]])}
    <header class="page-head">
      <h1>${title}</h1>
      <p class="lead">${intro}</p>
    </header>
    <div class="country-tiles${data.countries.length > 2 ? ' compact-tiles' : ''}">${cards}</div>
    <nav class="return" aria-label="ほかの読み方">
      <a href="${url(route.chapter(data.intro.id))}">${icon('book')}共通導入を読む</a>
      <a href="${url(route.themes)}">${icon('grid')}テーマから探す</a>
    </nav>
  </div>`
  )
}

export function countryPage(data, country, base) {
  const ctx = layout(data, route.course(country.id), base, 'countries')
  const { page, url, crumb, image, chapterLink } = ctx
  const chapters = data.forCourse(country.id)
  return page(
    country.name + 'の目次',
    country.intro,
    `<div class="wrap catalog ${paint(country)}">
    ${crumb([['国から探す', route.countries], [country.name]])}
    <header class="country-banner">
      ${image(country.art, country.alt, 1240, 620, 'eager', 'country-scene')}
      <div><div class="country-name"><h1>${esc(country.name)}</h1><small>全${chapters.length}章</small></div>
      <p class="lead">${esc(country.intro)}</p></div>
    </header>
    <div class="catalog-grid">
      <aside><h2>主な登場人物</h2>${personCards(country.people.map(data.person), ctx)}
        <a class="go-link" href="${url(route.about + '#people')}">登場人物一覧 ${icon('arrow')}</a>
      </aside>
      <section>
        <div class="shelf-top">
          ${sectionTitle('list', '章の目次')}
          <a class="go-link" href="${url(route.browse(null, country.id))}">${icon('grid')}テーマで絞る</a>
        </div>
        <div class="chapter-list">${chapters.map((c, i) => chapterLink(c, false, i < 2)).join('')}</div>
      </section>
    </div>
    <nav class="return" aria-label="ほかの読み方"><a href="${url(route.chapter(data.intro.id))}">${icon('book')}共通導入を読む</a>
    <a href="${url(route.countries)}">${icon('globe')}ほかの国を探す</a></nav>
  </div>`
  )
}

function castDirectory(data, ctx) {
  // Group by editorial roles, never by birthplace. Show each person exactly once.
  const membership = new Map(data.people.map(p => [p.id, []]))
  for (const country of data.countries) {
    for (const id of country.people) membership.get(id).push(country.id)
  }
  const shared = data.people.filter(p => membership.get(p.id).length !== 1)
  const groups = [
    { id: 'cast', name: '共通の登場人物', members: shared },
    ...data.countries.map(c => ({
      id: 'cast-' + c.id,
      name: c.name,
      course: c.id,
      members: c.people.filter(id => membership.get(id).length === 1).map(data.person),
    })),
  ].filter(g => g.members.length)
  const jumps =
    groups.length > 4
      ? `<nav class="cast-jumps" aria-label="登場人物のグループ">${groups
          .map(g => `<a href="#${g.id}">${esc(g.name)}</a>`)
          .join('')}</nav>`
      : ''
  return (
    jumps +
    groups
      .map(
        g => `<section id="${g.id}" class="cast-group">
    <div class="cast-head">
      <h3>${esc(g.name)}</h3>
      <a class="go-link" href="${ctx.url(g.course ? route.course(g.course) : route.chapter(data.intro.id))}">
        ${g.course ? esc(g.name) + 'の目次へ' : '共通導入を読む'} ${icon('arrow')}
      </a>
    </div>
    ${personCards(g.members, ctx, 'h4')}
    ${jumps ? '<a class="cast-back" href="#people">登場人物の一覧へ戻る ↑</a>' : ''}
  </section>`
      )
      .join('')
  )
}

export function aboutPage(data, base) {
  const ctx = layout(data, route.about, base, 'about')
  const { page, url, crumb } = ctx
  const title = 'この教材について'
  return page(
    title,
    data.site.intro,
    `<div class="wrap about tone-blue">
    ${crumb([[title]])}
    <header class="page-head"><h1>${title}</h1>
      <p class="lead">「${esc(data.site.title)}」は、外国出身の同僚や取引先と一緒に働く人のための読み物です。身近なやり取りを通じて、相手の経験や希望に耳を傾けるきっかけを探ります。</p>
    </header>
    <div class="prose">
      <section>${sectionTitle('book', '一話の読み方')}
        <p>一話ごとに短い漫画、文化や調査をもとにした背景解説、職場での工夫をまとめました。コマの番号順にお読みください。「会話をテキストで読む」では、場面と台詞をまとめて読めます。</p>
        <p>初めてなら<a class="inline-link" href="${url(route.chapter(data.intro.id))}">共通導入</a>へ。<a class="inline-link" href="${url(route.countries)}">国ごとの目次</a>から順に読んだり、<a class="inline-link" href="${url(route.themes)}">テーマと国</a>を組み合わせて一話を選んだりできます。</p>
      </section>
    </div>
    <section id="people">${sectionTitle('talk', '登場人物')}
      <p>舞台は東京の計測機器メーカー。新しい製品の開発に関わる同僚たちの物語です。</p>
      ${castDirectory(data, ctx)}
    </section>
    <div class="prose">
      <section>${sectionTitle('notes', '資料と物語について')}
        <p>登場人物や台詞、会社の仕組みは教材のための創作です。家庭での習慣や食の好みも、登場人物それぞれのものです。漫画と挿絵には画像生成AIを用いました。街や建物の風景はイメージです。</p>
        <p>文化の紹介や研究・調査の内容は、各章末の参考資料から原文をたどれます。「参照箇所と対象を見る」を開くと、調査の時期や対象、本文の根拠になった箇所が分かります。</p>
      </section>
      <section>${sectionTitle('info', '閲覧について')}
        <p>この教材にはログインや採点はありません。教材の機能として閲覧履歴や読了記録を保存せず、アクセス解析も行いません。ブラウザの通常の履歴や、配信サービス側の接続記録は別に扱われます。</p>
      </section>
    </div>
  </div>`
  )
}
