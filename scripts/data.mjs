import { readFileSync, readdirSync } from 'node:fs'

const read = name => JSON.parse(readFileSync(`content/${name}.json`, 'utf8'))
const readAll = dir =>
  readdirSync('content/' + dir)
    .sort()
    .filter(f => f.endsWith('.json'))
    .map(f => read(dir + '/' + f.slice(0, -5)))

export function index(items, key = 'id') {
  const map = new Map()
  for (const item of items) {
    if (!item[key] || map.has(item[key])) throw Error(`IDがないか、重複しています (${key}) ${item[key]}`)
    map.set(item[key], item)
  }
  return id => {
    if (!map.has(id)) throw Error(`参照先がありません (${key}) ${id}`)
    return map.get(id)
  }
}
export function validateBase(base) {
  if (base && (!/^\/(?:[a-zA-Z0-9_.-]+\/)*$/.test(base) || /\/\.{1,2}\//.test(base))) {
    throw Error('BASE_PATH は / または /repo/ の形式です')
  }
}

export function loadData() {
  const site = read('site')
  const courses = read('courses').sort((a, b) => a.order - b.order)
  const countries = courses.filter(c => c.kind === 'country')
  const themes = read('themes')
  const people = read('people')
  const chapters = readAll('chapters')
  const comics = readAll('comics')
  const sources = read('sources')
  const claims = read('evidence')
  const course = index(courses)
  const chapter = index(chapters)
  const comic = index(comics, 'chapter')
  const person = index(people)
  const speaker = (chapterId, by) => (comic(chapterId).guests?.includes(by) ? by : person(by).short)
  const theme = index(themes)
  const source = index(sources)
  const claim = index(claims)
  chapters.sort((a, b) => course(a.course).order - course(b.course).order || a.order - b.order)
  const intro = chapters.find(c => course(c.course).kind === 'intro')
  const forCourse = id => chapters.filter(c => c.course === id)
  const forTheme = id => chapters.filter(c => c.themes.includes(id))
  return {
    site,
    courses,
    countries,
    themes,
    people,
    chapters,
    comics,
    sources,
    claims,
    course,
    chapter,
    comic,
    person,
    speaker,
    theme,
    source,
    claim,
    intro,
    forCourse,
    forTheme,
  }
}
