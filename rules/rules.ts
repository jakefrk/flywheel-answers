// The rules the AI can't overrule. The agent receives these results and explains
// them. It never does the math itself, never re-ranks the problems, and never
// decides on its own whether a campaign qualifies for an answer.
import type { BuyerCampaign, LossReason } from './types.ts'

// Campaigns this small go straight to support. The ad server keeps little detail
// on the long tail, and these advertisers rarely ask.
export const LONG_TAIL_LIMIT = 20_000

// Problems the buyer can act on, which come first in the advice.
// Higher bids aren't here on purpose: "bid more" is true of nearly every lost
// auction, so it isn't useful advice on its own.
const BUYER_CAN_FIX: LossReason[] = ['mediaFile', 'awaitingReview', 'belowFloor', 'bidTooLate', 'noBid', 'frequencyCap']

const WHAT_TO_DO: Record<LossReason, string> = {
  mediaFile: 'Fix or replace the media file, then ask for it to be checked again.',
  awaitingReview: 'Upload media files earlier, so approval is done before the campaign starts.',
  belowFloor: 'Bid at least the floor for the times of day you want to reach.',
  bidTooLate: 'Ask your DSP why its bids are arriving after the auction closes.',
  noBid: "Ask your DSP why it didn't bid. Budget, pacing and targeting settings live there.",
  frequencyCap: 'Add more media files, so viewers who saw one ad can be shown another.',
  higherBid: 'Other buyers valued these opportunities more. Raising your bid is one option.',
  slotReserved: 'These slots were already reserved. Nothing to change on your side.',
  publisherRule: "These slots weren't available to you under the publisher's rules.",
  categoryBlocked: "The publisher doesn't accept ads in your category. Support can confirm.",
  experienceCap: 'The ad break was already full. Nothing to change on your side.',
  neverPlayed: 'The viewer left before the ad played. Nothing to change on your side.',
  unknown: "The ad server didn't record why. Support can look into it.",
}

const total = (numbers: number[]) => numbers.reduce((sum, n) => sum + n, 0)

export function summarize(campaign: BuyerCampaign) {
  const eligible = total(campaign.daily.map((d) => d.eligible))
  const impressions = total(campaign.daily.map((d) => d.impressions))
  const lastDay = campaign.daily[campaign.daily.length - 1]?.date

  if (eligible < LONG_TAIL_LIMIT)
    return { kind: 'sendToSupport' as const, eligible, impressions, reason: 'Too small for a detailed answer.' }

  const problems = campaign.issues
    .map((issue) => ({
      reason: issue.reason,
      lost: issue.count,
      cause: issue.cause,
      firstSeen: issue.firstSeen,
      // A problem that didn't happen on the last day has probably been fixed already.
      stillHappening: issue.lastSeen === lastDay,
      buyerCanFix: BUYER_CAN_FIX.includes(issue.reason),
      whatToDo: WHAT_TO_DO[issue.reason],
      // Money the buyer wanted to spend and couldn't, at their own bid price.
      // Not the publisher's lost revenue: another ad may have filled the slot.
      unspent: Math.round((issue.count * campaign.bidCpm) / 1000),
    }))
    // Problems the buyer can fix come first. Within each group, the biggest first.
    .sort((a, b) => Number(b.buyerCanFix) - Number(a.buyerCanFix) || b.lost - a.lost)

  return {
    kind: 'explain' as const,
    eligible,
    impressions,
    lost: eligible - impressions,
    playedShare: Math.round((impressions / eligible) * 100),
    problems,
    // A big unexplained gap is something only a person can dig into.
    suggestSupportCase: problems.some((p) => p.reason === 'unknown' && p.lost >= (eligible - impressions) * 0.2),
  }
}

// The same campaign and topic always give the same ID. The ad server refuses a
// second case with an ID it has already seen, so a retry, a crash or a buyer
// asking twice can't open a duplicate. Topic is a loss reason, or 'general'.
export function supportCaseId(campaignId: string, topic: LossReason | 'general') {
  return `case-${campaignId}-${topic}`
}
