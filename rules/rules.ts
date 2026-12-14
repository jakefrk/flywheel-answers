// The rules the AI can't overrule. The agent receives these results and explains
// them. It never does the math itself, never re-ranks the problems, and never
// decides on its own whether a campaign qualifies for an answer.
import type { BuyerCampaign, LossReason } from './types.ts'

// Campaigns this small go straight to support. The ad server keeps little detail
// on the long tail, and these advertisers rarely ask.
export const LONG_TAIL_LIMIT = 20_000

// Jake's rule: if the buyer can change it, explain it fully and say what to do.
// Some of these are shared with the publisher (the floor, media file specs), but
// the buyer can always act: bid more, re-encode, loosen their own cap.
const BUYER_CAN_FIX: LossReason[] = ['mediaFile', 'awaitingReview', 'belowFloor', 'higherBid', 'bidTooLate', 'noBid', 'frequencyCap']

// Where in the ad's path each loss happened. "Didn't win" and "won but never
// played" are different problems with different owners, so we never mix them.
const STAGE: Record<LossReason, string> = {
  noBid: "Flywheel DSP didn't bid",
  bidTooLate: "Flywheel DSP didn't bid",
  belowFloor: "Didn't qualify",
  awaitingReview: "Didn't qualify",
  mediaFile: "Didn't qualify",
  frequencyCap: "Didn't qualify",
  notAvailable: 'Not available',
  higherBid: 'Lost the auction',
  neverPlayed: "Won, but didn't play",
  unknown: 'Not recorded',
}

const WHAT_TO_DO: Record<LossReason, string> = {
  mediaFile:
    "If the file is slow to load, host it on a faster CDN. If it misses the publisher's specs, such as bitrate, re-encode it. Then ask for it to be checked again.",
  awaitingReview: 'Upload media files earlier, so approval is done before the campaign starts.',
  belowFloor: 'Bid at least the floor for the times of day you want to reach.',
  higherBid: 'Other buyers bid more for these. Raising your bid is the lever you control.',
  bidTooLate: 'Bids arrived after the auction closed. Open a support case so the Flywheel DSP team can look at response times.',
  noBid: "Check the campaign's budget, pacing and targeting in Flywheel DSP: one of them held these bids back.",
  frequencyCap: "Your own campaign's frequency cap stopped these. Loosen it in the campaign's settings, or add more media files.",
  notAvailable: "These weren't available to your campaign. Nothing to change on your side. Support can talk it through.",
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
      stage: STAGE[issue.reason],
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
    // So is a campaign the publisher mostly isn't taking, like a blocked category.
    suggestSupportCase: problems.some(
      (p) => (p.reason === 'unknown' || p.reason === 'notAvailable') && p.lost >= (eligible - impressions) * 0.2,
    ),
  }
}

// The same campaign and topic always give the same ID. The ad server refuses a
// second case with an ID it has already seen, so a retry, a crash or a buyer
// asking twice can't open a duplicate. Topic is a loss reason, or 'general'.
export function supportCaseId(campaignId: string, topic: LossReason | 'general') {
  return `case-${campaignId}-${topic}`
}
