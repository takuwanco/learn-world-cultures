import { icon } from './icons.mjs'
import { esc, layout, paint, route } from './layout.mjs'

// Both the static routes and the filter choices use the same chapter set.
export function matchingChapters(data, theme, country) {
  const chapters = country ? data.forCourse(country.id) : data.chapters
  return theme ? chapters.filter(c => c.themes.includes(theme.id)) : chapters
}

export function themesPage(data, theme, base, country) {
  const file = route.browse(theme?.id, country?.id)
  const { page, url, chapterLink, crumb } = layout(data, file, base, 'themes')
  const chapters = matchingChapters(data, theme, country)
  const heading = 'テーマから探す'
  const selection =
    country && theme ? `${country.name}「${theme.name}」` : country?.name || theme?.name
  const title = selection ? selection + 'の章' : heading
  const intro = theme?.summary || '国とテーマを組み合わせて、読みたい章を探せます。'

  function choice(label, symbol, nextTheme, nextCountry) {
    const path = route.browse(nextTheme?.id, nextCountry?.id)
    const text = (symbol ? icon(symbol) : '') + esc(label)
    if (!matchingChapters(data, nextTheme, nextCountry).length) {
      return `<span class="unavailable">${text}<small>0章</small></span>`
    }
    const current = path === file ? ' aria-current="page"' : ''
    return `<a href="${url(path)}"${current}>${text}</a>`
  }

  const themes = [null, ...data.themes]
    .map(t => choice(t?.name || 'すべてのテーマ', t?.icon, t, country))
    .join('')
  const empty = theme ? data.countries.filter(c => !matchingChapters(data, theme, c).length) : []
  const fold = empty.length >= 4
  const countries = [null, ...data.countries]
    .filter(c => !fold || !empty.includes(c))
    .map(c => choice(c?.name || 'すべての国', null, theme, c))
    .join('')
  const unavailable = fold
    ? `<details><summary>このテーマの章がない国（${empty.length}）${icon('down')}</summary>
        <p>${empty.map(c => esc(c.name)).join('、')}</p></details>`
    : ''
  const reset = selection
    ? `<a class="reset-filters" href="${url(route.themes)}">絞り込みを解除</a>`
    : ''

  return page(
    title,
    intro,
    `<div class="wrap themes">
    ${crumb(selection ? [[heading, route.themes], [selection]] : [[heading]])}
    <header class="page-head"><h1>${heading}</h1><p class="lead">${esc(intro)}</p></header>
    <a class="skip" href="#results">章の一覧へ移動</a>
    <div class="chapter-filters">
      <nav class="filters" aria-label="テーマで絞り込む">
        <strong>テーマ</strong><div>${themes}</div>
      </nav>
      <nav class="country-filters ${paint(country || {})}" aria-label="国で絞り込む">
        <strong>国</strong><div>${countries}${unavailable}</div>
      </nav>
    </div>
    <section class="results" id="results" tabindex="-1">
      <div class="results-title">
        <h2>${selection ? esc(selection) : 'すべての章'} <small>全${chapters.length}章</small></h2>
        ${reset}
      </div>
      <div class="chapter-list">${chapters.map((c, i) => chapterLink(c, true, i < 2)).join('')}</div>
    </section>
  </div>`
  )
}
