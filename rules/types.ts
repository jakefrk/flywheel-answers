// What the app receives from the publisher's ad server about one campaign.
// This is the agreed shape between the two systems. The app never imports the
// ad server's code, because in production they run in different places.

// The only loss reasons a buyer ever sees. Publisher-only reasons arrive already
// combined as notAvailable.
export const BUYER_REASONS = [
  'noBid', 'bidTooLate', 'belowFloor', 'higherBid', 'awaitingReview', 'mediaFile', 'frequencyCap',
  'notAvailable', 'neverPlayed', 'unknown',
] as const
export type LossReason = (typeof BUYER_REASONS)[number]

export type BuyerIssue = {
  reason: LossReason
  count: number
  firstSeen: string
  lastSeen: string
  cause: string
  samples: { id: string; time: string; bidCpm: number }[]
}

export type BuyerCampaign = {
  id: string
  buyerName: string
  category: string
  name: string
  publisher: string
  inventory: string
  bidCpm: number
  floors: { daytime: number; evening: number }
  daily: { date: string; eligible: number; impressions: number; lost: Partial<Record<LossReason, number>> }[]
  issues: BuyerIssue[]
}
