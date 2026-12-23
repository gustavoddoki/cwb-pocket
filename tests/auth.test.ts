import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { afterEach, test } from 'node:test'
import { generateToken, getAuthenticatedUserId } from '../lib/auth'

const original = process.env.JWT_SECRET
afterEach(() => {
  if (original === undefined) delete process.env.JWT_SECRET
  else process.env.JWT_SECRET = original
})

test('refuses to issue tokens without a configured secret', () => {
  delete process.env.JWT_SECRET
  assert.throws(() => generateToken({ userId: 'visitor' }), /JWT_SECRET/)
})

test('accepts a signed session and rejects it after key rotation', () => {
  process.env.JWT_SECRET = randomBytes(32).toString('hex')
  const token = generateToken({ userId: 'visitor' })
  const request = new Request('http://localhost', { headers: { authorization: 'Bearer ' + token } })
  assert.equal(getAuthenticatedUserId(request), 'visitor')
  process.env.JWT_SECRET = randomBytes(32).toString('hex')
  assert.equal(getAuthenticatedUserId(request), null)
})
