import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advertisers } from './advertisers.ts'
import { publishers } from './publishers.ts'
import { sum } from './build.ts'
import { generateCampaigns, generateMoreCampaigns, ISSUE_THRESHOLD } from './generate.ts'
import { campaigns, type Campaign } from './records.ts'
import { reasonNames, type LossReason } from './reasons.ts'
import { getCampaignForBuyer, getCampaignForSales } from './views.ts'

const main = campaigns.find((c) => c.id === 'HL-4878')!
const eligible = (c: Campaign) => sum(c.daily.map((d) => d.eligible))
const lostTo = (c: Campaign, reason: LossReason) => sum(c.daily.map((d) => d.lost[reason]))

test('every eligible opportunity is either an impression or has a loss reason', () => {
  for (const campaign of campaigns)
    for (const day of campaign.daily) {
      assert.equal(day.impressions + sum(Object.values(day.lost)), day.eligible, `${campaign.id} ${day.date}`)
      assert.ok(day.impressions >= 0, campaign.id)
    }
})

test('the main example is 800,000 eligible and 568,000 impressions', () => {
  assert.equal(eligible(main), 800_000)
  assert.equal(sum(main.daily.map((d) => d.impressions)), 568_000)
})

test('every large loss has an issue, and its count matches the daily totals', () => {
  for (const campaign of campaigns)
    for (const reason of reasonNames) {
      const lost = lostTo(campaign, reason)
      const explained = sum(campaign.issues.filter((i) => i.reason === reason).map((i) => i.count))
      assert.equal(explained, lost >= ISSUE_THRESHOLD ? lost : 0, `${campaign.id} ${reason}`)
    }
})

test('some tiny campaigns have no logged causes, on purpose', () => {
  assert.ok(campaigns.some((c) => c.issues.length === 0 && eligible(c) < 20_000))
})

test('the data is varied', () => {
  assert.equal(new Set(advertisers.map((a) => a.id)).size, 400)
  assert.equal(new Set(advertisers.map((a) => a.category)).size, 40)
  // Every campaign ID is unique, every advertiser has at least 5, the test buyers 15.
  assert.equal(new Set(campaigns.map((c) => c.id)).size, campaigns.length)
  const perBuyer = (id: string) => campaigns.filter((c) => c.buyerId === id).length
  assert.ok(advertisers.every((a) => perBuyer(a.id) >= 5))
  for (const id of ['alder-finch', 'quillhaven-gallery', 'emberlyn-streaming', 'junipeak-brewing']) {
    assert.equal(perBuyer(id), 15)
    // Names are distinct within an account, so "compare Gift Guide and Loyalty" is unambiguous.
    assert.equal(new Set(campaigns.filter((c) => c.buyerId === id).map((c) => c.name)).size, 15)
  }
  assert.equal(new Set(campaigns.map((c) => c.inventory)).size, 8)
  // Every publisher is used, and each campaign runs on inventory its publisher sells, at or above its floors.
  assert.equal(new Set(campaigns.map((c) => c.publisher)).size, publishers.length)
  for (const c of campaigns) {
    const p = publishers.find((x) => x.name === c.publisher)!
    assert.ok(p.inventory.includes(c.inventory), `${c.id} ${c.inventory} on ${c.publisher}`)
    assert.deepEqual(c.floors, p.floors)
  }
  // Junipeak stays small, and every Emberlyn campaign is turned away.
  assert.ok(campaigns.filter((c) => c.buyerId === 'junipeak-brewing').every((c) => eligible(c) < 20_000))
  assert.ok(campaigns.filter((c) => c.buyerId === 'emberlyn-streaming').every((c) => sum(c.daily.map((d) => d.impressions)) === 0))
  const counts = campaigns.map(eligible)
  assert.ok(Math.max(...counts) > 5_000_000 && Math.min(...counts) < 5_000)
})

test('the data is the same every time', () => {
  assert.deepEqual(generateCampaigns(), generateCampaigns())
  assert.deepEqual(generateMoreCampaigns(), generateMoreCampaigns())
})

test('no buyer ever receives confidential details', () => {
  for (const campaign of campaigns) {
    const seen = JSON.stringify(getCampaignForBuyer(campaign.id, campaign.buyerId))
    const secrets = ['confidential', 'averageWinningCpm', 'otherBuyer', 'Competitive separation', 'sponsorship']
    for (const issue of campaign.issues) if (issue.confidential) secrets.push(issue.confidential.otherBuyer)
    for (const secret of secrets) assert.ok(!seen.includes(secret), `${campaign.id} leaked: ${secret}`)
  }
})

test("a buyer can't open another buyer's campaign, or learn that it exists", () => {
  const other = campaigns.find((c) => c.buyerId === 'larkspur-denim')!
  assert.equal(getCampaignForBuyer(other.id, 'alder-finch'), null)
  assert.equal(getCampaignForBuyer('HL-0000', 'alder-finch'), null)
})

test('the sales team sees the full reason', () => {
  const issue = getCampaignForSales('HL-4878')?.issues.find((i) => i.reason === 'publisherRule')
  assert.equal(issue?.confidential?.otherBuyer, 'Larkspur Denim')
})

test('publisher-only reasons reach the buyer as one total, with no reason or examples', () => {
  const hiddenNames = ['publisherRule', 'slotReserved', 'categoryBlocked', 'experienceCap']
  for (const c of campaigns) {
    const seen = getCampaignForBuyer(c.id, c.buyerId)!
    const text = JSON.stringify(seen)
    for (const name of hiddenNames) assert.ok(!text.includes(name), `${c.id} showed ${name}`)
    // The totals still add up, so nothing looks missing.
    for (const day of seen.daily) {
      const lost = Object.values(day.lost).reduce((a, b) => a + b, 0)
      assert.equal(day.eligible - day.impressions, lost, `${c.id} ${day.date}`)
    }
    for (const issue of seen.issues.filter((i) => i.reason === 'notAvailable')) assert.equal(issue.samples.length, 0)
  }
  const main = getCampaignForBuyer('HL-4878', 'alder-finch')!
  assert.equal(main.issues.find((i) => i.reason === 'notAvailable')?.count, 19_000)
})
