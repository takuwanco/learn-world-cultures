// Original single-stroke pictograms. The surrounding label carries the accessible name.
const paths = {
  book: '<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15"/>',
  globe:
    '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19M4.5 6.5a20 20 0 0 0 15 0m-15 11a20 20 0 0 1 15 0"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  left: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  bowl: '<path d="M2 12h20a10.1 10.1 0 0 1-7 8v1H9v-1a10.1 10.1 0 0 1-7-8ZM8 9C6 6 10 6 8 3m4 6c-2-3 2-3 0-6m4 6c-2-3 2-3 0-6"/>',
  lantern:
    '<rect x="5" y="5" width="14" height="13" rx="5"/><path d="M9 2h6M9 5q-3 6 0 13m6-13q3 6 0 13m-3 0V5M9 21h6m-3-3v3"/>',
  light:
    '<path d="M2 14h20a10.5 10.5 0 0 1-20 0Zm10-3c-5-2-1-6 0-9 1 3 5 7 0 9ZM4 7l2 2m14-2-2 2M9 21h6"/>',
  talk: '<path d="M16 10a7 7 0 0 1-7 7 8 8 0 0 1-3-.6L2 18l1-4A7 7 0 1 1 16 10Z"/><path d="M18 9c4 1 5 5 3 9l1 3-4-1a7 7 0 0 1-7-1M6.5 10h.1m2.4 0h.1m2.4 0h.1"/>',
  case: '<rect x="2" y="7" width="20" height="13" rx="2"/><path d="M8 7V4h8v3M2 12q10 4 20 0m-10 1v3"/>',
  list: '<path d="M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11"/>',
  text: '<path d="M4 5h16M4 10h16M4 15h16M4 20h10"/>',
  ext: '<path d="M14 3h7v7M21 3l-10 10m8 0v7H4V5h7"/>',
  notes: '<path d="M13 4H4v17h16v-9M10 12l9-10 3 3-10 10-4 1Z"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5M12 7.5v.2"/>',
  flag: '<path d="M5 22V4q4-3 8-1t8 0v11q-4 2-8 0t-8 1"/>',
}
export function icon(name) {
  if (!Object.hasOwn(paths, name)) throw Error('未定義のアイコンです: ' + name)
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
}
