// Makes campaigns for the other 399 advertisers, each with its own story: first one
// each (the originals, which the tests know by ID), then more for everyone.
// The randomness starts from a fixed number, so everyone gets exactly the same data
// every time. That keeps tests and demos repeatable.
import { advertisers, type Advertiser } from './advertisers.ts'
import { buildIssue, dates, noLosses, sum } from './build.ts'
import { GOOSE_PLUS, publishers, type Publisher } from './publishers.ts'
import type { Campaign, Issue } from './records.ts'
import { MEDIA_LIMITS, reasonNames, type LossReason } from './reasons.ts'

// The ad server writes an issue once a failure has happened 500 times. Below that, the
// reason only shows up in the daily totals. This is deliberate: the long tail of tiny
// bidders rarely asks, so we don't spend storage on them. The agent sends them to support.
export const ISSUE_THRESHOLD = 500

function randomFrom(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

// What mainly goes wrong, and how common that story is.
const stories: [LossReason | 'healthy', number][] = [
  ['healthy', 18],
  ['belowFloor', 14],
  ['higherBid', 14],
  ['mediaFile', 15],
  ['noBid', 9],
  ['slotReserved', 8],
  ['frequencyCap', 8],
  ['experienceCap', 5],
  ['awaitingReview', 5],
  ['bidTooLate', 4],
  ['unknown', 3],
]

// Smallest and largest eligible count over 10 days, and how common that size is.
const sizes: [number, number, number][] = [
  [5_000_000, 20_000_000, 4],
  [1_000_000, 5_000_000, 12],
  [200_000, 1_000_000, 29],
  [20_000, 200_000, 33],
  [300, 20_000, 22], // the long tail, barely bidding
]

export const INVENTORY = ['CTV', 'Web', 'In-app', 'Live', 'On-demand', 'Premium', 'Linear', 'FAST']

const THEMES = [
  'Holiday Push', 'Year-End Sale', 'Brand Awareness', 'New Year Launch', 'Gift Guide', 'Winter Promo',
  'Retargeting', 'Weekend Flash Sale', 'Game Day', 'Prospecting', 'Loyalty', 'Last-Minute Gifts',
  'Product Launch', 'Seasonal Favorites', 'Always On',
]

// The test buyers each get 15 campaigns, so there's plenty to compare.
// Everyone else gets 5 to 12.
const TEST_BUYERS = ['alder-finch', 'quillhaven-gallery', 'emberlyn-streaming', 'junipeak-brewing']

export function generateMoreCampaigns(): Campaign[] {
  const more: Campaign[] = []
  let number = 6000
  advertisers.forEach((advertiser, a) => {
    const total = TEST_BUYERS.includes(advertiser.id) ? 15 : 5 + ((a * 7) % 8)
    for (let k = 1; k < total; k++) {
      // Spread each buyer's campaigns over the publishers, each on inventory that publisher sells.
      const publisher = publishers[(a + k) % publishers.length]
      const inventory = publisher.inventory[(a + 3 * k) % publisher.inventory.length]
      more.push(
        generateCampaign(advertiser, number++, {
          name: THEMES[(a + k) % THEMES.length], // 14 different names for a buyer with 15
          publisher,
          inventory,
          // Junipeak is the small advertiser: all its campaigns stay in the long tail.
          small: advertiser.id === 'junipeak-brewing',
        }),
      )
    }
  })
  return more
}

export function generateCampaigns(): Campaign[] {
  return advertisers
    .filter((a) => a.id !== 'alder-finch')
    .map((advertiser, i) => generateCampaign(advertiser, 5000 + i))
}

function generateCampaign(
  advertiser: Advertiser,
  number: number,
  extra?: { name: string; publisher: Publisher; inventory: string; small: boolean },
): Campaign {
  // The original one-per-advertiser campaigns all run on Goose+, so their stories stay the same.
  const publisher = extra?.publisher ?? GOOSE_PLUS
  const floors = publisher.floors
  const random = randomFrom(number * 7919)
  for (let i = 0; i < 5; i++) random() // the first few values from nearby seeds look alike
  const between = (low: number, high: number) => low + random() * (high - low)
  const whole = (low: number, high: number) => Math.round(between(low, high))
  const choose = <T>(options: T[], weight: (option: T) => number) => {
    let ticket = random() * sum(options.map(weight))
    return options.find((option) => (ticket -= weight(option)) < 0) ?? options[options.length - 1]
  }

  const story = choose(stories, (s) => s[1])[0]
  const [low, high] = extra?.small ? sizes[sizes.length - 1] : choose(sizes, (s) => s[2])
  const total = low * (high / low) ** random() // spreads sizes evenly between small and large

  // Only a campaign that bids under the evening floor can lose to it.
  // (On Goose+ these are $9 to $21, and $22 to $38.)
  const bidCpm = story === 'belowFloor' ? whole(floors.daytime - 5, floors.evening - 1) : whole(floors.evening, floors.evening + 16)

  // The share of opportunities lost to each reason.
  const share = noLosses()
  share.noBid = between(0.01, 0.06)
  share.higherBid = between(0.02, 0.08)
  share.slotReserved = between(0, 0.02)
  share.frequencyCap = between(0, 0.02)
  share.publisherRule = random() < 0.5 ? between(0.005, 0.03) : 0
  share.neverPlayed = between(0.005, 0.02)
  share.unknown = between(0, 0.004)
  if (story !== 'healthy') share[story] = between(0.2, 0.6)
  if (story === 'belowFloor' && bidCpm < floors.daytime) share.belowFloor = 0.88 // too low all day

  const changeDay = whole(3, 6)
  const daily = dates.map((date, day) => {
    const eligible = Math.max(1, Math.round((total / 10) * between(0.8, 1.2)))
    const lost = noLosses()
    if (advertiser.blocked) {
      lost.categoryBlocked = eligible
      return { date, eligible, impressions: 0, lost }
    }
    for (const reason of reasonNames) {
      let rate = share[reason] * between(0.85, 1.15)
      if (reason === 'mediaFile' && day < changeDay) rate = 0 // a bad file went live partway through
      if (reason === 'awaitingReview' && day >= changeDay) rate = 0 // the file was approved
      if (reason === 'frequencyCap') rate *= (day + 1) / 5.5 // builds up as viewers see the ad again
      lost[reason] = Math.round(eligible * rate)
    }
    // Never lose more than there was.
    const lostTotal = sum(Object.values(lost))
    if (lostTotal > eligible) for (const reason of reasonNames) lost[reason] = Math.floor((lost[reason] * eligible) / lostTotal)
    return { date, eligible, impressions: eligible - sum(Object.values(lost)), lost }
  })

  const rivals = advertisers.filter((a) => a.categoryId === advertiser.categoryId && a.id !== advertiser.id && !a.blocked)
  const otherBuyer = rivals.length ? rivals[whole(0, rivals.length - 1)].name : 'none'
  const fileName = `${advertiser.id}-30s.mp4`
  const mediaFileCause = choose(
    [
      `${fileName} took ${whole(620, 4200).toLocaleString('en-US')} ms to respond. ${publisher.name}'s limit is ${MEDIA_LIMITS.maxResponseMs} ms.`,
      `${fileName} has a bitrate of ${(whole(9, 95) * 100).toLocaleString('en-US')} kbps. ${publisher.name}'s minimum is ${MEDIA_LIMITS.minBitrateKbps.toLocaleString('en-US')} kbps.`,
      `${advertiser.id}-30s.webm is a WebM file. Only ${MEDIA_LIMITS.format} is accepted.`,
    ],
    () => 1,
  )

  const causes: Record<LossReason, string> = {
    noBid: "No bid was sent for these. The campaign's budget, pacing or targeting settings in Flywheel held it back.",
    bidTooLate: `Bids arrived after ${whole(320, 900)} ms on average. The auction closes at 300 ms.`,
    belowFloor:
      bidCpm < floors.daytime
        ? `The campaign bid a $${bidCpm} CPM. The floor is $${floors.daytime} in the daytime and $${floors.evening} in the evening.`
        : `The campaign bid a $${bidCpm} CPM in the evening, when the floor is $${floors.evening}.`,
    higherBid: 'Another eligible buyer bid more.',
    slotReserved: 'The slot was reserved for another buyer.',
    awaitingReview: `${fileName} was waiting for approval until ${dates[changeDay]}.`,
    publisherRule: "Not eligible under the publisher's rules.",
    categoryBlocked: `${publisher.name} doesn't accept ads in this category: ${advertiser.name.endsWith('Streaming') ? 'Music and Video Streaming Services' : advertiser.category}.`,
    mediaFile: mediaFileCause,
    frequencyCap: `Viewers had already seen this ad ${whole(3, 6)} times that day, the most this campaign's own frequency cap allows.`,
    experienceCap: 'The ad break had already reached its limit for ad time or repeated ads.',
    neverPlayed: 'The bid won, but the viewer left or the stream ended before the ad played.',
    unknown: 'The ad server did not record a reason for these.',
  }
  const secrets: Partial<Record<LossReason, Issue['confidential']>> = {
    publisherRule: { detail: 'Competitive separation: a competing ad was already in the break.', otherBuyer },
    slotReserved: { detail: 'Held for a sponsorship or guaranteed campaign.', otherBuyer },
  }

  const issues = reasonNames
    .map((reason) => ({ reason, perDay: daily.map((d) => d.lost[reason]) }))
    .filter(({ perDay }) => sum(perDay) >= ISSUE_THRESHOLD)
    .map(({ reason, perDay }) => buildIssue(number, reason, perDay, bidCpm, causes[reason], secrets[reason]))

  return {
    id: `HL-${number}`,
    buyerId: advertiser.id,
    buyerName: advertiser.name,
    category: advertiser.category,
    name: extra?.name ?? `${advertiser.name}, December 2026`,
    // Taken from the number, not the random draws, so the original campaigns stay the same.
    publisher: publisher.name,
    inventory: extra?.inventory ?? publisher.inventory[number % publisher.inventory.length],
    bidCpm,
    floors,
    daily,
    issues,
    confidential: { averageWinningCpm: Math.round((bidCpm + between(0.05, 9)) * 100) / 100 },
  }
}
