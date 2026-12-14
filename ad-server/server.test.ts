import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handle } from './server.ts'

const call = (path: string, init: RequestInit & { buyer?: string; key?: string } = {}) =>
  handle(
    new Request(`http://ad-server${path}`, {
      ...init,
      headers: {
        'x-api-key': init.key ?? 'local-only-key',
        ...(init.buyer && { 'x-buyer-id': init.buyer }),
        'content-type': 'application/json',
      },
    }),
  )

test('calls without the key are refused', async () => {
  assert.equal((await call('/buyer/campaigns/HL-4878', { buyer: 'alder-finch', key: 'wrong' })).status, 401)
})

test("a buyer gets their own campaign, and not someone else's", async () => {
  assert.equal((await call('/buyer/campaigns/HL-4878', { buyer: 'alder-finch' })).status, 200)
  assert.equal((await call('/buyer/campaigns/HL-4878', { buyer: 'larkspur-denim' })).status, 404)
})

test('the same support case is only opened once', async () => {
  const body = JSON.stringify({ caseId: 'case-HL-4878-mediaFile', campaignId: 'HL-4878', topic: 'mediaFile', summary: 'test' })
  const first = await (await call('/support-cases', { method: 'POST', body, buyer: 'alder-finch' })).json()
  const second = await (await call('/support-cases', { method: 'POST', body, buyer: 'alder-finch' })).json()
  assert.equal(first.alreadyOpen, false)
  assert.equal(second.alreadyOpen, true)
  assert.equal(second.openedAt, first.openedAt)
})

test("a buyer can't open a case on someone else's campaign", async () => {
  const body = JSON.stringify({ caseId: 'case-HL-4878-general', campaignId: 'HL-4878', topic: 'general', summary: 'x' })
  assert.equal((await call('/support-cases', { method: 'POST', body, buyer: 'larkspur-denim' })).status, 404)
})

test('two requests for the same case at the same moment still make one case', async () => {
  const body = JSON.stringify({ caseId: 'case-HL-4878-higherBid', campaignId: 'HL-4878', topic: 'higherBid', summary: 'race' })
  const results = await Promise.all(
    [1, 2, 3].map(async () => (await call('/support-cases', { method: 'POST', body, buyer: 'alder-finch' })).json()),
  )
  assert.equal(results.filter((r) => r.alreadyOpen === false).length, 1)
})

test('a case carries numbers from the ad server, with no hidden reasons', async () => {
  const body = JSON.stringify({ caseId: 'case-HL-4878-notAvailable', campaignId: 'HL-4878', topic: 'notAvailable', summary: 'x' })
  const opened = await (await call('/support-cases', { method: 'POST', body, buyer: 'alder-finch' })).json()
  assert.equal(opened.evidence.eligible, 800_000)
  assert.equal(opened.evidence.impressions, 568_000)
  assert.equal(opened.evidence.lostByReason.notAvailable, 19_000)
  assert.equal(opened.evidence.lostByReason.publisherRule, undefined)
})
