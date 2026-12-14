import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkMessage, LIMITS, overLimit, visitorOf } from './limits.ts'

test('a visitor is refused after the hourly limit, and allowed again an hour later', () => {
  const start = 1_000_000
  for (let i = 0; i < LIMITS.perVisitorPerHour; i++) assert.equal(overLimit('test-visitor', LIMITS.perVisitorPerHour, start + i), false)
  assert.equal(overLimit('test-visitor', LIMITS.perVisitorPerHour, start + 100), true)
  assert.equal(overLimit('another-visitor', LIMITS.perVisitorPerHour, start + 100), false)
  assert.equal(overLimit('test-visitor', LIMITS.perVisitorPerHour, start + 60 * 60 * 1000), false)
})

test('long messages and files are refused', () => {
  assert.equal(checkMessage('Why is HL-4878 under-delivering?'), 'ok')
  assert.equal(checkMessage('x'.repeat(LIMITS.maxMessageLength + 1)), 'too_long')
  assert.equal(checkMessage([{ type: 'text', text: 'x'.repeat(300) }, { type: 'text', text: 'x'.repeat(300) }]), 'too_long')
  assert.equal(checkMessage([{ type: 'file' }]), 'not_text')
})

test('the visitor is the first forwarded address', () => {
  assert.equal(visitorOf(new Request('http://x', { headers: { 'x-forwarded-for': '203.0.113.7, 10.0.0.1' } })), '203.0.113.7')
  assert.equal(visitorOf(new Request('http://x')), 'unknown')
})
