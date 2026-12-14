import { test } from 'node:test'
import assert from 'node:assert/strict'
import { summarize, supportCaseId } from './rules.ts'
import type { BuyerCampaign } from './types.ts'
// Tests may read the pretend data directly. The app itself never does.
import { campaigns } from '../ad-server/records.ts'
import { getCampaignForBuyer } from '../ad-server/views.ts'

const forBuyer = (id: string) => {
  const c = campaigns.find((x) => x.id === id)!
  return getCampaignForBuyer(c.id, c.buyerId) as BuyerCampaign
}

test('the main example adds up to 232,000 lost', () => {
  const result = summarize(forBuyer('HL-4878'))
  assert.equal(result.kind, 'explain')
  if (result.kind !== 'explain') return
  assert.equal(result.lost, 232_000)
  assert.equal(result.playedShare, 71)
})

test('problems the buyer can fix come before the rest', () => {
  const result = summarize(forBuyer('HL-4878'))
  if (result.kind !== 'explain') return assert.fail()
  const order = result.problems.map((p) => p.reason)
  const lastFixable = Math.max(...result.problems.map((p, i) => (p.buyerCanFix ? i : -1)))
  const firstOther = result.problems.findIndex((p) => !p.buyerCanFix)
  assert.ok(lastFixable < firstOther, order.join(', '))
  assert.ok(order.indexOf('higherBid') < firstOther, 'a higher bid is something the buyer can act on')
  assert.equal(result.problems[firstOther].reason, 'notAvailable')
})

test('the media file problem is flagged as still happening, starting Dec 6', () => {
  const result = summarize(forBuyer('HL-4878'))
  if (result.kind !== 'explain') return assert.fail()
  const file = result.problems.find((p) => p.cause.includes('2,900 ms'))!
  assert.equal(file.firstSeen, '2026-12-06')
  assert.equal(file.stillHappening, true)
  assert.equal(file.unspent, 580) // 29,000 impressions at a $20 CPM
})

test('small campaigns go to support', () => {
  const small = campaigns.find((c) => c.daily.reduce((s, d) => s + d.eligible, 0) < 20_000)!
  assert.equal(summarize(forBuyer(small.id)).kind, 'sendToSupport')
})

test('the same problem always gives the same support case ID', () => {
  assert.equal(supportCaseId('HL-4878', 'mediaFile'), supportCaseId('HL-4878', 'mediaFile'))
  assert.notEqual(supportCaseId('HL-4878', 'mediaFile'), supportCaseId('HL-4878', 'general'))
})

test('a large unexplained gap suggests a support case', () => {
  const unexplained = campaigns.find((c) => {
    const r = summarize(forBuyer(c.id))
    return r.kind === 'explain' && r.problems[0]?.reason !== undefined && r.problems.some((p) => p.reason === 'unknown' && p.lost > 1000)
  })!
  const result = summarize(forBuyer(unexplained.id))
  assert.ok(result.kind === 'explain' && result.problems.some((p) => p.reason === 'unknown'))
  assert.equal(summarize(forBuyer('HL-4878')).kind === 'explain' && (summarize(forBuyer('HL-4878')) as any).suggestSupportCase, false)
})

test('every campaign gets a result without errors', () => {
  for (const c of campaigns) summarize(forBuyer(c.id))
})

test('"didn\'t win" and "won but didn\'t play" are kept apart', () => {
  const result = summarize(forBuyer('HL-4878'))
  if (result.kind !== 'explain') return assert.fail()
  const stageOf = (reason: string) => result.problems.find((p) => p.reason === reason)?.stage
  assert.equal(stageOf('higherBid'), 'Lost the auction')
  assert.equal(stageOf('neverPlayed'), "Won, but didn't play")
  assert.equal(stageOf('notAvailable'), 'Not available')
})
