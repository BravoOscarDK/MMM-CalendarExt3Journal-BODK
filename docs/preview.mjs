/* global window, document */
import * as library from '../CX3_Shared/CX3_shared.js'

// Freeze only this standalone demo; the installed module uses the real clock.
const RealDate = Date
globalThis.Date = class extends RealDate {
  constructor(...args) { super(...(args.length ? args : [2026, 11, 10, 12, 0])) }
  static now() { return new RealDate(2026, 11, 10, 12).valueOf() }
}
const events = []
const samples = [
  [0, 9, 1.5, 'Ugeplanlægning', '#68b5ff'],
  [1, 14, 2, 'Projektworkshop', '#68b5ff'],
  [2, 17, 2, 'Træning', '#90d6a0'],
  [3, 10, 1.5, 'Teammøde', '#68b5ff'],
  [4, 15, 2, 'Projektstatus', '#68b5ff'],
  [5, 11, 3, 'Familiefrokost', '#f4c778'],
  [6, 9, 2, 'Morgentur', '#90d6a0'],
]
for (const week of [0, 1]) {
  for (const [day, hour, duration, title, color] of samples) {
    const start = new Date(2026, 11, 7 + week * 7 + day, hour).valueOf()
    events.push({ title, startDate: start, endDate: start + duration * 3600000,
      fullDayEvent: false, calendarName: 'Demo', color, symbol: ['calendar'],
      location: '', description: '' })
  }
}
library.prepareMagic()
for (const offset of [0, 1]) {
  const activeConfig = { ...window.journal.defaults, instanceId: `demo_${offset}`,
    language: 'da', locale: 'da-DK', staticWeek: true, weekOffset: offset,
    days: 7, firstDayOfWeek: 1, minimalDaysOfNewYear: 4, weekends: [6, 0],
    beginHour: 7, hourLength: 16, height: '400px', useSymbol: false }
  const instance = { ...window.journal, activeConfig, library, _ready: true,
    eventPool: new Map([['demo', structuredClone(events)]]) }
  const section = document.createElement('section')
  const heading = document.createElement('h2')
  heading.innerHTML = `${offset ? 'Næste uge' : 'Denne uge'} <small>weekOffset: ${offset} · ${offset ? '14.–20.' : '7.–13.'} december</small>`
  section.append(heading, instance.getDom())
  document.getElementById('weeks').append(section)
  instance.stop()
}
document.documentElement.dataset.ready = 'true'
