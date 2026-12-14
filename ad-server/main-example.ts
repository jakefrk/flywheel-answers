// The main demo story, written by hand so every number is deliberate:
// eligible 800,000 times, 568,000 impressions. Where did the other 232,000 go?
import { buildIssue, dates, FLOORS, noLosses } from './build.ts'
import type { Campaign } from './records.ts'

// One number per day, Dec 1 to Dec 10.
const eligible = [78000, 80000, 79000, 83000, 86000, 84000, 77000, 79000, 76000, 78000]
const impressions = [59300, 60900, 60300, 63200, 65400, 55700, 50500, 51900, 49800, 51000]
const noBid = [6000, 6000, 5800, 6100, 6300, 6200, 5900, 5900, 5800, 6000]
const higherBid = [5000, 5200, 5100, 5400, 5700, 5500, 5000, 5100, 4900, 5100]
const belowFloor = [4700, 4800, 4700, 5000, 5200, 5000, 4600, 4700, 4600, 4700]
const publisherRule = [1800, 1900, 1900, 2000, 2100, 2000, 1800, 1900, 1800, 1800]
const neverPlayed = [1200, 1200, 1200, 1300, 1300, 1200, 1100, 1200, 1100, 1200]
// Two new media files went live on Dec 6, and both cause problems.
const slowFile = [0, 0, 0, 0, 0, 5900, 5700, 5900, 5700, 5800]
const lowBitrate = [0, 0, 0, 0, 0, 2500, 2400, 2400, 2300, 2400]

const number = 4878
const bidCpm = 20

export const mainExample: Campaign = {
  id: `HL-${number}`,
  buyerId: 'alder-finch',
  buyerName: 'Alder & Finch',
  category: 'Clothing and Accessories',
  name: 'Alder & Finch, Christmas 2026',
  publisher: 'Goose+',
  inventory: 'CTV',
  bidCpm,
  floors: FLOORS,
  daily: dates.map((date, day) => ({
    date,
    eligible: eligible[day],
    impressions: impressions[day],
    lost: {
      ...noLosses(),
      noBid: noBid[day],
      higherBid: higherBid[day],
      belowFloor: belowFloor[day],
      mediaFile: slowFile[day] + lowBitrate[day],
      publisherRule: publisherRule[day],
      neverPlayed: neverPlayed[day],
    },
  })),
  issues: [
    buildIssue(number, 'noBid', noBid, bidCpm, "No bid was sent for these. The campaign's budget, pacing or targeting settings in Flywheel held it back."),
    buildIssue(number, 'higherBid', higherBid, bidCpm, 'Another eligible buyer bid more.'),
    buildIssue(number, 'belowFloor', belowFloor, bidCpm, 'The campaign bid a $20 CPM in the evening, when the floor is $22.'),
    buildIssue(number, 'mediaFile', slowFile, bidCpm, "holiday-30s-v2.mp4 took 2,900 ms to respond. Goose+'s limit is 500 ms."),
    buildIssue(number, 'mediaFile', lowBitrate, bidCpm, "holiday-15s-v2.mp4 has a bitrate of 4,500 kbps. Goose+'s minimum is 10,000 kbps."),
    buildIssue(number, 'publisherRule', publisherRule, bidCpm, "Not eligible under the publisher's rules.", {
      detail: 'Competitive separation: a competing ad was already in the break.',
      otherBuyer: 'Larkspur Denim',
    }),
    buildIssue(number, 'neverPlayed', neverPlayed, bidCpm, 'The bid won, but the viewer left or the stream ended before the ad played.'),
  ],
  confidential: { averageWinningCpm: 26.4 },
}
