import { campaigns, type Campaign, type Issue } from './records.ts'
import type { LossReason } from './reasons.ts'

// Decision: confidential details are removed here, on the publisher's side, before
// anything is sent to the app. The AI model can't leak what it never receives.
// Trade-off: the publisher has to maintain these rules.

// Decision (Jake's rule): a buyer learns the reason for a loss only if they can do
// something about it. Losses only the publisher controls become one total,
// "not available", with no reason, cause or examples. Saying "competitive
// separation" or "held for a sponsorship" would tell a buyer about other buyers.
// Trade-off: a buyer can't tell a blocked category from a full ad break, so some
// will open support cases a reason would have answered.
export const PUBLISHER_ONLY: LossReason[] = ['publisherRule', 'slotReserved', 'categoryBlocked', 'experienceCap']
const NOT_AVAILABLE_CAUSE = "Not available to this campaign, for reasons on the publisher's side."

// We list what a buyer may see, and don't list what to hide. If someone adds a new
// confidential field later, it stays private until a person chooses to share it.
function issueForBuyer(issue: Issue) {
  return {
    reason: issue.reason as string,
    count: issue.count,
    firstSeen: issue.firstSeen,
    lastSeen: issue.lastSeen,
    cause: issue.cause,
    samples: issue.samples,
  }
}

function notAvailableIssue(hidden: Issue[]) {
  if (hidden.length === 0) return []
  return [{
    reason: 'notAvailable',
    count: hidden.reduce((sum, i) => sum + i.count, 0),
    firstSeen: hidden.map((i) => i.firstSeen).sort()[0],
    lastSeen: hidden.map((i) => i.lastSeen).sort().at(-1)!,
    cause: NOT_AVAILABLE_CAUSE,
    // No examples: the times of these losses could hint at a rival's schedule.
    samples: [],
  }]
}

function lostForBuyer(lost: Record<LossReason, number>) {
  const shown: Record<string, number> = { notAvailable: 0 }
  for (const [reason, count] of Object.entries(lost) as [LossReason, number][]) {
    if (PUBLISHER_ONLY.includes(reason)) shown.notAvailable += count
    else shown[reason] = count
  }
  return shown
}

function campaignForBuyer(campaign: Campaign) {
  return {
    id: campaign.id,
    buyerName: campaign.buyerName,
    category: campaign.category,
    name: campaign.name,
    publisher: campaign.publisher,
    inventory: campaign.inventory,
    bidCpm: campaign.bidCpm,
    floors: campaign.floors,
    daily: campaign.daily.map((d) => ({ date: d.date, eligible: d.eligible, impressions: d.impressions, lost: lostForBuyer(d.lost) })),
    issues: [
      ...campaign.issues.filter((i) => !PUBLISHER_ONLY.includes(i.reason)).map(issueForBuyer),
      ...notAvailableIssue(campaign.issues.filter((i) => PUBLISHER_ONLY.includes(i.reason))),
    ],
  }
}

// All of one buyer's campaigns, each with secrets removed.
export function listForBuyer(buyerId: string) {
  return campaigns.filter((c) => c.buyerId === buyerId).map(campaignForBuyer)
}

export function getCampaignForBuyer(campaignId: string, buyerId: string) {
  const campaign = campaigns.find((c) => c.id === campaignId && c.buyerId === buyerId)
  // Same answer for "doesn't exist" and "isn't yours", so a buyer can't use this
  // to find out which campaign IDs are real.
  return campaign ? campaignForBuyer(campaign) : null
}

// Full details, for the publisher's own sales team only.
export function getCampaignForSales(campaignId: string) {
  return campaigns.find((c) => c.id === campaignId) ?? null
}
