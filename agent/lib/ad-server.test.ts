import { test } from 'node:test'
import assert from 'node:assert/strict'
import { onlyExpectedFields } from './ad-server.ts'

// The second layer: even if the ad server makes a mistake, the app drops it.
test('the app drops unexpected fields and hides unknown reasons', () => {
  const fromAdServer = {
    id: 'HL-1', buyerName: 'Test', category: 'Test', name: 'Test', bidCpm: 20,
    floors: { daytime: 14, evening: 22 },
    confidential: { averageWinningCpm: 26.4 },
    daily: [{ date: '2026-12-01', eligible: 100, impressions: 80, lost: { higherBid: 5, publisherRule: 15 } }],
    issues: [{ reason: 'publisherRule', count: 15, firstSeen: '2026-12-01', lastSeen: '2026-12-01', cause: 'Competitive separation with another apparel brand', samples: [{ id: 'b1', time: '20:01', bidCpm: 20 }], otherBuyer: 'Larkspur Denim' }],
  }
  const kept = onlyExpectedFields(fromAdServer)
  const text = JSON.stringify(kept)
  for (const secret of ['confidential', '26.4', 'publisherRule', 'Larkspur', 'Competitive separation', 'b1']) assert.ok(!text.includes(secret), secret)
  assert.deepEqual(kept.daily[0].lost, { higherBid: 5, notAvailable: 15 })
  assert.equal(kept.issues[0].reason, 'notAvailable')
})
