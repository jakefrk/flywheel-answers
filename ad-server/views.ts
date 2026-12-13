import { campaigns, type Campaign, type Issue } from './records.ts'

// Decision: confidential details are removed here, on the publisher's side, before
// anything is sent to the app. The AI model can't leak what it never receives.
// Trade-off: the publisher has to maintain these rules.

// We list what a buyer may see, and don't list what to hide. If someone adds a new
// confidential field later, it stays private until a person chooses to share it.
function issueForBuyer(issue: Issue) {
  return {
    reason: issue.reason,
    count: issue.count,
    firstSeen: issue.firstSeen,
    lastSeen: issue.lastSeen,
    cause: issue.cause,
    samples: issue.samples,
  }
}

function campaignForBuyer(campaign: Campaign) {
  return {
    id: campaign.id,
    buyerName: campaign.buyerName,
    category: campaign.category,
    name: campaign.name,
    bidCpm: campaign.bidCpm,
    floors: campaign.floors,
    daily: campaign.daily,
    issues: campaign.issues.map(issueForBuyer),
  }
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
