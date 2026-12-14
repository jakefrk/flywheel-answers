// Pretend records from Flywheel, a made-up ad server that many made-up publishers use.
// This holds confidential data. Nothing outside ad-server/ should import it.
import { generateCampaigns, generateMoreCampaigns } from './generate.ts'
import { mainExample } from './main-example.ts'
import type { LossReason } from './reasons.ts'

export type DailyTotals = {
  date: string
  eligible: number
  impressions: number
  lost: Record<LossReason, number>
}

export type SampleBid = { id: string; time: string; bidCpm: number }

// One issue covers a whole batch of identical failures. A real ad server handles
// far too many bids to store the full story for each one, so we log the cause once,
// with a count and a few examples.
export type Issue = {
  reason: LossReason
  count: number
  firstSeen: string
  lastSeen: string
  cause: string
  samples: SampleBid[]
  confidential?: { detail: string; otherBuyer: string }
}

export type Campaign = {
  id: string
  buyerId: string
  buyerName: string
  category: string
  name: string
  // The publisher the campaign runs on, such as Goose+ or Hula.
  publisher: string
  // Where the ads run: CTV, Web, In-app, Live, On-demand, Premium, Linear or FAST.
  inventory: string
  bidCpm: number
  floors: { daytime: number; evening: number }
  daily: DailyTotals[]
  issues: Issue[]
  confidential: { averageWinningCpm: number }
}

export const campaigns: Campaign[] = [mainExample, ...generateCampaigns(), ...generateMoreCampaigns()]
