// What the app receives from the publisher's ad server about one campaign.
// This is the agreed shape between the two systems. The app never imports the
// ad server's code, because in production they run in different places.
export type LossReason =
  | 'noBid' | 'bidTooLate' | 'belowFloor' | 'higherBid' | 'slotReserved' | 'awaitingReview'
  | 'publisherRule' | 'categoryBlocked' | 'mediaFile' | 'frequencyCap' | 'experienceCap' | 'neverPlayed' | 'unknown'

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
  bidCpm: number
  floors: { daytime: number; evening: number }
  daily: { date: string; eligible: number; impressions: number; lost: Record<LossReason, number> }[]
  issues: BuyerIssue[]
}
