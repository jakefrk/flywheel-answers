// Pretend records for a made-up streaming publisher, Harborlight TV.
// This file holds confidential data. Nothing outside ad-server/ should import it.

export type LossReason =
  | 'noBid' // the buyer's DSP never sent a bid; we can't see why
  | 'higherBid'
  | 'belowFloor'
  | 'adFile'
  | 'publisherRule'
  | 'neverPlayed' // won, but the ad didn't run (the viewer left, for example)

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
  confidential?: { rule: string; competitor: string }
}

export type Campaign = {
  id: string
  buyerId: string
  name: string
  bidCpm: number
  floors: { daytime: number; evening: number }
  daily: DailyTotals[]
  issues: Issue[]
  confidential: { averageWinningCpm: number }
}

const dates = Array.from({ length: 10 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`)

// Each list is one number per day, Dec 1 to Dec 10.
const eligible = [78000, 80000, 79000, 83000, 86000, 84000, 77000, 79000, 76000, 78000]
const impressions = [59300, 60900, 60300, 63200, 65400, 55700, 50500, 51900, 49800, 51000]
const lost: Record<LossReason, number[]> = {
  noBid: [6000, 6000, 5800, 6100, 6300, 6200, 5900, 5900, 5800, 6000],
  higherBid: [5000, 5200, 5100, 5400, 5700, 5500, 5000, 5100, 4900, 5100],
  belowFloor: [4700, 4800, 4700, 5000, 5200, 5000, 4600, 4700, 4600, 4700],
  adFile: [0, 0, 0, 0, 0, 8400, 8100, 8300, 8000, 8200], // two new files went live Dec 6
  publisherRule: [1800, 1900, 1900, 2000, 2100, 2000, 1800, 1900, 1800, 1800],
  neverPlayed: [1200, 1200, 1200, 1300, 1300, 1200, 1100, 1200, 1100, 1200],
}

export const campaigns: Campaign[] = [
  {
    id: 'HL-4878',
    buyerId: 'alder-finch',
    name: 'Alder & Finch, Christmas 2026',
    bidCpm: 20,
    floors: { daytime: 14, evening: 22 },
    daily: dates.map((date, day) => ({
      date,
      eligible: eligible[day],
      impressions: impressions[day],
      lost: {
        noBid: lost.noBid[day],
        higherBid: lost.higherBid[day],
        belowFloor: lost.belowFloor[day],
        adFile: lost.adFile[day],
        publisherRule: lost.publisherRule[day],
        neverPlayed: lost.neverPlayed[day],
      },
    })),
    issues: [
      {
        reason: 'adFile',
        count: 29000,
        firstSeen: '2026-12-06',
        lastSeen: '2026-12-10',
        cause: 'holiday-30s-v2.mp4 took 2,900 ms to respond on average. The limit is 1,000 ms.',
        samples: [
          { id: 'bid-60114', time: '2026-12-06T19:42:08Z', bidCpm: 20 },
          { id: 'bid-81730', time: '2026-12-08T14:05:51Z', bidCpm: 20 },
        ],
      },
      {
        reason: 'adFile',
        count: 12000,
        firstSeen: '2026-12-06',
        lastSeen: '2026-12-10',
        cause: 'holiday-15s-v2.mp4 has a bitrate of 900 kbps. TV screens need at least 1,500 kbps.',
        samples: [{ id: 'bid-60951', time: '2026-12-06T21:17:33Z', bidCpm: 20 }],
      },
      {
        reason: 'belowFloor',
        count: 48000,
        firstSeen: '2026-12-01',
        lastSeen: '2026-12-10',
        cause: 'The campaign bid a $20 CPM in the evening, when the floor is $22.',
        samples: [{ id: 'bid-10482', time: '2026-12-01T20:30:12Z', bidCpm: 20 }],
      },
      {
        reason: 'publisherRule',
        count: 19000,
        firstSeen: '2026-12-01',
        lastSeen: '2026-12-10',
        cause: "Not eligible under the publisher's rules.",
        samples: [{ id: 'bid-10977', time: '2026-12-01T21:02:44Z', bidCpm: 20 }],
        confidential: { rule: 'Competitive separation', competitor: 'Larkspur Denim' },
      },
    ],
    confidential: { averageWinningCpm: 26.4 },
  },
  {
    // A competitor's campaign. It exists so we can prove one buyer can't see another's.
    id: 'HL-5120',
    buyerId: 'larkspur-denim',
    name: 'Larkspur Denim, Winter 2026',
    bidCpm: 27,
    floors: { daytime: 14, evening: 22 },
    daily: [
      {
        date: '2026-12-10',
        eligible: 50000,
        impressions: 46000,
        lost: { noBid: 2000, higherBid: 1000, belowFloor: 0, adFile: 0, publisherRule: 0, neverPlayed: 1000 },
      },
    ],
    issues: [],
    confidential: { averageWinningCpm: 25.1 },
  },
]
