import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advertisers } from './advertisers.ts'
import { sum } from './build.ts'
import { generateCampaigns, needsIssue } from './generate.ts'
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
      assert.equal(explained, needsIssue(lost, eligible(campaign)) ? lost : 0, `${campaign.id} ${reason}`)
    }
})

test('every struggling campaign has at least one explained cause', () => {
  for (const campaign of campaigns) {
    const played = sum(campaign.daily.map((d) => d.impressions))
    if (played < eligible(campaign) * 0.5) assert.ok(campaign.issues.length > 0, campaign.id)
  }
})

test('the data is varied', () => {
  assert.equal(new Set(advertisers.map((a) => a.id)).size, 400)
  assert.equal(new Set(advertisers.map((a) => a.category)).size, 40)
  assert.equal(new Set(campaigns.map((c) => c.id)).size, 400)
  const counts = campaigns.map(eligible)
  assert.ok(Math.max(...counts) > 5_000_000 && Math.min(...counts) < 5_000)
})

test('the data is the same every time', () => {
  assert.deepEqual(generateCampaigns(), generateCampaigns())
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
