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
function countryGrid(data, { url, image }) {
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
function personCards(people, { portrait }) {
  return `<div class="person-cards">${people
    .map(
      p => `<div class="person">
    ${portrait(p.id)}
    <div><h3>${esc(p.name)}</h3>${p.name.replaceAll('・', ' ') === p.reading ? '' : `<small>${esc(p.reading)}</small>`}<p>${esc(p.from)}出身<br>${esc(p.job)}</p></div>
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
        ${sectionTitle('globe', '国から読む')}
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
        <div class="cast-strip" aria-hidden="true">${data.people.map(p => ctx.portrait(p.id)).join('')}</div>
      </section>
    </div>`,
    'home'
  )
}

export function countryPage(data, country, base) {
  const ctx = layout(data, route.course(country.id), base, country.id)
  const { page, url, crumb, image, chapterLink } = ctx
  const chapters = data.forCourse(country.id)
  return page(
    country.name + 'の目次',
    country.intro,
    `<div class="wrap catalog ${paint(country)}">
    ${crumb([[country.name]])}
    <header class="country-banner">
      ${image(country.art, country.alt, 1240, 620, 'eager', 'country-scene')}
      <div><div class="country-name"><h1>${esc(country.name)}</h1><small>全${chapters.length}章</small></div>
      <p class="lead">${esc(country.intro)}</p></div>
    </header>
    <div class="catalog-grid">
      <aside><h2>主な登場人物</h2>${personCards(country.people.map(data.person), ctx)}
        <a class="go-link" href="${url(route.about + '#people')}">登場人物一覧 ${icon('arrow')}</a>
      </aside>
      <section>${sectionTitle('list', '章の目次')}
        <div class="chapter-list">${chapters.map((c, i) => chapterLink(c, false, i < 2)).join('')}</div>
      </section>
    </div>
    <nav class="return" aria-label="ほかの読み方"><a href="${url(route.chapter(data.intro.id))}">${icon('book')}共通導入を読む</a>
    <a href="${url(route.themes)}">${icon('grid')}テーマ一覧へ</a></nav>
  </div>`
  )
}

export function themesPage(data, selected, base) {
  const title = selected ? selected.name : 'テーマ別一覧'
  const intro = selected ? selected.summary : '関心のあるテーマで、国を横断して章を探せます。'
  const file = selected ? route.theme(selected.id) : route.themes
  const { page, url, chapterLink, crumb } = layout(data, file, base, 'themes')
  const chapters = selected ? data.forTheme(selected.id) : data.chapters
  const filters = [{ name: 'すべて' }, ...data.themes]
    .map(t => {
      const active = (!selected && !t.id) || selected?.id === t.id
      return `<a href="${url(t.id ? route.theme(t.id) : route.themes)}"${active ? ' aria-current="page"' : ''}>${t.icon ? icon(t.icon) : ''}${esc(t.name)}</a>`
    })
    .join('')
  return page(
    title,
    intro,
    `<div class="wrap themes">
    ${crumb(selected ? [['テーマ別一覧', route.themes], [selected.name]] : [['テーマ別一覧']])}
    <header class="page-head"><h1>${esc(title)}</h1><p class="lead">${esc(intro)}</p></header>
    <nav class="filters" aria-label="テーマで絞り込む">${filters}</nav>
    <div class="results">
      <h2>${selected ? esc(selected.name) + 'の章' : 'すべての章'} <small>全${chapters.length}章</small></h2>
      <div class="chapter-list">${chapters.map((c, i) => chapterLink(c, true, i < 2)).join('')}</div>
    </div>
  </div>`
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
        <p>最初は<a class="inline-link" href="${url(route.chapter(data.intro.id))}">共通導入</a>から。好きな国の<a class="inline-link" href="${url(route.home + '#countries')}">目次</a>や<a class="inline-link" href="${url(route.themes)}">テーマ別一覧</a>からも始められます。章ごとのURLで同僚と一緒に読めます。</p>
      </section>
    </div>
    <section id="people">${sectionTitle('talk', '登場人物')}
      <p>舞台は東京の計測機器メーカー。新しい製品の開発に関わる同僚たちの物語です。</p>
      ${personCards(data.people, ctx)}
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
