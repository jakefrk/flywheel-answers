// Why an eligible opportunity didn't become an impression.
//
// Codes come from the IAB Tech Lab's OpenRTB 3.0 list of loss reasons, where one fits.
// 500 and up are ours: the standard reserves that range for each exchange to define.
export const reasons = {
  noBid: { code: null, label: "The buyer's DSP didn't bid" },
  bidTooLate: { code: 2, label: 'The bid arrived too late' },
  belowFloor: { code: 100, label: 'The bid was below the floor price' },
  higherBid: { code: 102, label: 'Another buyer bid more' },
  slotReserved: { code: 103, label: 'The slot was reserved for another buyer' },
  awaitingReview: { code: 201, label: 'The media file was waiting for approval' },
  publisherRule: { code: 205, label: "Not eligible under the publisher's rules" },
  categoryBlocked: { code: 209, label: "The publisher doesn't accept this category" },
  mediaFile: { code: 500, label: 'The media file failed a technical check' },
  frequencyCap: { code: 501, label: 'The viewer had already seen this ad enough times' },
  experienceCap: { code: 502, label: 'The ad break had reached a viewer experience limit' },
  neverPlayed: { code: null, label: "The bid won, but the ad didn't play" },
  // Real systems sometimes fail to record why. We keep these as their own group
  // instead of guessing, so the agent can say so honestly.
  unknown: { code: null, label: 'No reason was recorded' },
} as const

export type LossReason = keyof typeof reasons
export const reasonNames = Object.keys(reasons) as LossReason[]

// The publisher's technical limits for media files.
export const MEDIA_LIMITS = { maxResponseMs: 500, minBitrateKbps: 10_000, format: 'MP4' }
