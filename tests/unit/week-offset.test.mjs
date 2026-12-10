import assert from 'node:assert/strict'
import test from 'node:test'

let definition
globalThis.Module = { register: (name, value) => {
  assert.equal(name, 'MMM-CalendarExt3Journal-BODK')
  definition = value
} }
await import('../../MMM-CalendarExt3Journal-BODK.js')

test('language defaults, regional codes and invalid locale fallback', () => {
  assert.equal(definition.defaults.language, 'en')
  for (const [options, locale] of [
    [{}, 'en-GB'], [{ language: 'da' }, 'da-DK'],
    [{ language: 'da-DK' }, 'da-DK'], [{ language: 'unknown' }, 'en-GB'],
    [{ language: 'da', locale: 'invalid_locale' }, 'da-DK'],
    [{ language: 'en', locale: 'da-DK' }, 'da-DK'],
  ]) assert.equal(definition.resolveLocale(options), locale)
})

test('week offset moves both headers and event range across year boundaries', () => {
  const RealDate = globalThis.Date
  globalThis.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [2026, 11, 31, 12])) }
  }
  const element = () => ({
    classList: { add() {} }, style: { setProperty() {} }, dataset: {},
    children: [], appendChild(child) { this.children.push(child) },
    querySelector() { return element() },
  })
  globalThis.document = { createElement: element }
  try {
    for (const [staticWeek, offset, expected] of [
      [true, 0, [2026, 11, 28]], [true, 1, [2027, 0, 4]],
      [true, -1, [2026, 11, 21]], [true, '2', [2027, 0, 11]],
      [true, undefined, [2026, 11, 28]], [true, 'invalid', [2026, 11, 28]],
      [false, 1, [2026, 11, 31]],
    ]) {
      let range
      const instance = {
        _ready: true, _suspended: true,
        library: {
          loaded: true,
          getBeginOfWeek: () => new Date(2026, 11, 28),
          isToday: () => false, isThisMonth: () => false,
          isThisYear: () => false, isWeekend: () => -1,
        },
        drawEvents: (_dom, _options, value) => { range = value },
      }
      const options = { ...definition.defaults, locale: 'en-GB', staticWeek,
        days: 7, beginHour: 7, hourLength: 16, weekOffset: offset }
      const dom = definition.drawBoard.call(instance, element(), options)
      const start = new Date(...expected)
      assert.equal(range.startDay.valueOf(), start.valueOf())
      assert.equal(range.startHour.getHours(), 7)
      assert.equal(range.startHour.getDate(), start.getDate())
      const header = dom.children[0].children[0].children[1]
      assert.equal(Number(header.children[0].dataset.dateValue), start.valueOf())
      const end = new Date(...expected)
      end.setDate(end.getDate() + 6)
      assert.equal(Number(header.children[6].dataset.dateValue), end.valueOf())
    }
  } finally {
    globalThis.Date = RealDate
    delete globalThis.document
  }
})
