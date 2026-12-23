import assert from 'node:assert/strict'
import test from 'node:test'
import { generateRoute } from '../services/itinerary-generator'

const origin = { lat: -25.43, lng: -49.27 }
const near = { id: 'near', latitude: origin.lat, longitude: origin.lng, category: 'landmark' } as const
const far = { ...near, id: 'far', latitude: -25.45 }
const morning = new Date('2026-01-10T08:00:00-03:00')

test('orders by proximity and visits each ID once', () => {
  const route = generateRoute([far, near, near], origin, 3, morning)
  assert.deepEqual(route.map(stop => stop.establishment_id), ['near', 'far'])
})

test('accepts an exact fit and includes walking in the budget', () => {
  assert.equal(generateRoute([near], origin, 1, morning).length, 1)
  assert.equal(generateRoute([far], origin, 1, morning).length, 0)
})

test('reserves a lunch break using Curitiba local time', () => {
  const start = new Date('2026-01-10T14:30:00Z')
  assert.equal(generateRoute([near], origin, 1, start).length, 0)
  assert.equal(generateRoute([near], origin, 2, start).length, 1)
})
