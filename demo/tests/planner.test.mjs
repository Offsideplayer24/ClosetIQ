import test from 'node:test'
import assert from 'node:assert/strict'
import { addDays, plan, sampleItems, sampleTrip, savedJacket, tripInput } from '../src/model.ts'

const dinner = { dinner: true }
const second = { id: 'extra', name: 'White T-shirt', category: 'tee' }
const tee = result => result.rows.find(row => row.category === 'tee')

test('removing one of two packed tops reopens the return-day gap', () => {
  const packed = [sampleItems[0].id, second.id]
  const both = plan(sampleTrip(), [...sampleItems, second], dinner, packed)
  assert.equal(tee(both).packed, 2)
  assert.equal(both.pieces, 3)
  const one = plan(sampleTrip(), sampleItems, dinner, packed)
  assert.equal(one.pieces, 2)
  assert.equal(tee(one).packed, 1)
  assert.equal(tee(one).missing, 1)
  assert.deepEqual(tee(one).uses.map(tee(one).covers), [true, false])
  assert.equal(one.missing, both.missing + 1)
})

test('one pair of trousers covers three occasions, with an optional jacket outside the total', () => {
  const items = [...sampleItems, second, ...['formal','shirt','sleep'].map(category => ({ id: category, name: category, category }))]
  const ready = plan(sampleTrip(), items, dinner)
  assert.equal(ready.missing, 0)
  assert.equal(ready.target, 6)
  assert.equal(ready.pieces, 6)
  assert.equal(ready.required.find(r => r.category === 'trousers').uses.length, 3)
  assert.deepEqual(ready.suggestions.map(r => r.category), ['jacket'])
  const extra = plan(sampleTrip(), [...items, savedJacket], dinner)
  assert.equal(extra.missing, 0)
  assert.equal(extra.pieces, 7)
  const cold = sampleTrip()
  cold.weather.min = 4
  const winter = plan(cold, items, dinner)
  assert.equal(winter.suggestions.length, 0)
  assert.deepEqual(winter.required.filter(r => r.missing).map(r => r.category), ['coat'])
})

test('repeat events share a top on the same day and optional events respect attendance', () => {
  const trip = sampleTrip()
  assert.ok(!plan(trip, [], {}).rows.some(r => r.category === 'shirt'))
  trip.events.push({ ...trip.events[0], id: 'lunch', title: 'Lunch', optional: false })
  assert.equal(plan(trip, [], dinner).rows.find(r => r.category === 'shirt').target, 1)
  trip.events[2].date = trip.end
  assert.equal(plan(trip, [], dinner).rows.find(r => r.category === 'shirt').target, 2)
})

test('day trips need no sleepwear and longer trips allow laundry', () => {
  const trip = sampleTrip()
  trip.events = []
  trip.end = trip.start
  assert.ok(!plan(trip, [], {}).rows.some(r => r.category === 'sleep'))
  trip.end = addDays(trip.start, 8)
  const row = tee(plan(trip, sampleItems, {}))
  assert.equal(row.target, 7)
  assert.equal(row.missing, 6)
  assert.equal(row.laundry, true)
})

test('city input and longer descriptions survive the manual fallback', () => {
  for (const city of ['Boston', 'New York City', 'Montréal', 'São Paulo', '北京']) {
    assert.equal(tripInput(' ' + city + ' ').destination, city)
  }
  const notes = 'I am flying to Boston for a wedding this weekend.'
  assert.deepEqual(tripInput(notes), {destination: '', notes})
})
