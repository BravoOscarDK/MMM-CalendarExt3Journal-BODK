import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderEventJournal, renderEventAgenda } from '../../lib/calendar.mjs'

function element () {
  const classes = []
  return {
    classes, children: [], dataset: {}, style: { setProperty () {} },
    classList: { add: (...names) => classes.push(...names) },
    appendChild (child) { this.children.push(child) },
  }
}

global.document = { createElement: element, getElementById: element }
global.window = { getComputedStyle: () => ({ getPropertyValue: () => 'rgb(0, 0, 0)' }) }

const event = {
  title: 'Meeting', location: 'Office', description: 'Planning', symbol: [],
  startDate: +new Date(2026, 2, 4, 14), endDate: +new Date(2026, 2, 4, 15),
}
const options = { locale: 'da-DK', eventTimeOptions: { timeStyle: 'short' } }
const find = (root, name) => root.children.find(child => child.classes.includes(name))

test('journal defaults retain all fields and compact mode keeps the title and time range', () => {
  const full = renderEventJournal(event, options)
  assert.equal(find(full, 'description').textContent, event.description)
  assert.equal(find(full, 'location').textContent, event.location)
  const compact = renderEventJournal(event, { ...options, showDescription: false, showLocation: false })
  assert.equal(find(find(compact, 'headline'), 'title').textContent, event.title)
  assert.equal(find(compact, 'description'), undefined)
  assert.equal(find(compact, 'location'), undefined)
  assert.match(find(compact, 'time').innerHTML, />14<.*>15</)
})

test('start only and hidden fields are independent', () => {
  const block = renderEventJournal(event, { ...options, showTitle: false, showEndTime: false, showLocation: false })
  assert.equal(find(find(block, 'headline'), 'title'), undefined)
  assert.ok(find(block, 'description'))
  assert.match(find(block, 'time').innerHTML, />14</)
  assert.doesNotMatch(find(block, 'time').innerHTML, />15</)
  assert.equal(find(renderEventJournal(event, { ...options, showTime: false }), 'time'), undefined)
})

test('agenda respects time settings in both multiday formats', () => {
  const multi = { ...event, isMultiday: true, endDate: +new Date(2026, 2, 5, 15) }
  for (const showMultidayEventsOnce of [true, false]) {
    const headline = flags => find(renderEventAgenda(multi, { ...options, showMultidayEventsOnce, ...flags }), 'headline')
    assert.ok(find(headline({}), 'endTime'))
    assert.ok(find(headline({ showEndTime: false }), 'startTime'))
    assert.equal(find(headline({ showEndTime: false }), 'endTime'), undefined)
    assert.equal(find(headline({ showTime: false }), 'time'), undefined)
    assert.equal(find(headline({ showTitle: false }), 'title'), undefined)
  }
})
