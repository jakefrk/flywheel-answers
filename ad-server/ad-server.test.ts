import { test } from 'node:test'
import assert from 'node:assert/strict'
import { campaigns, type LossReason } from './records.ts'
import { getCampaignForBuyer, getCampaignForSales } from './views.ts'

const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0)

test('every eligible opportunity is either an impression or has a loss reason', () => {
  for (const campaign of campaigns)
    for (const day of campaign.daily)
      assert.equal(day.impressions + sum(Object.values(day.lost)), day.eligible, `${campaign.id} ${day.date}`)
})

test('the main example is 800,000 eligible and 568,000 impressions', () => {
  const { daily } = campaigns[0]
  assert.equal(sum(daily.map((d) => d.eligible)), 800_000)
  assert.equal(sum(daily.map((d) => d.impressions)), 568_000)
})

test('issue counts match the daily totals for the same reason', () => {
  const { daily, issues } = campaigns[0]
  for (const reason of new Set<LossReason>(issues.map((i) => i.reason)))
    assert.equal(
      sum(issues.filter((i) => i.reason === reason).map((i) => i.count)),
      sum(daily.map((d) => d.lost[reason])),
      reason,
    )
})

test('a buyer never receives confidential details', () => {
  const seen = JSON.stringify(getCampaignForBuyer('HL-4878', 'alder-finch'))
  for (const secret of ['Larkspur', 'Competitive separation', '26.4', 'confidential'])
    assert.ok(!seen.includes(secret), `leaked: ${secret}`)
})

test("a buyer can't open another buyer's campaign, or learn that it exists", () => {
  assert.equal(getCampaignForBuyer('HL-5120', 'alder-finch'), null)
  assert.equal(getCampaignForBuyer('HL-9999', 'alder-finch'), null)
})

test('the sales team sees the full reason', () => {
  const issue = getCampaignForSales('HL-4878')?.issues.find((i) => i.reason === 'publisherRule')
  assert.equal(issue?.confidential?.competitor, 'Larkspur Denim')
})
