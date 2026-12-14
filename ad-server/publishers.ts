// The publishers that use Flywheel to deliver their ads. All made up.
// Each sets its own floor prices and only sells the kinds of inventory it has.

export type Publisher = {
  id: string
  name: string
  kind: string
  inventory: string[]
  floors: { daytime: number; evening: number }
}

export const publishers: Publisher[] = [
  { id: 'goose-plus', name: 'Goose+', kind: 'Streaming service, owned by XYZ Media Corp', inventory: ['CTV', 'On-demand', 'Live', 'Premium', 'FAST', 'Web', 'In-app'], floors: { daytime: 14, evening: 22 } },
  { id: 'viewtube', name: 'ViewTube', kind: 'Video sharing site and app', inventory: ['Web', 'In-app', 'CTV', 'On-demand', 'Live'], floors: { daytime: 8, evening: 12 } },
  { id: 'rainforest-market', name: 'Rainforest Market', kind: 'Online store with its own streaming', inventory: ['Web', 'In-app', 'FAST', 'CTV'], floors: { daytime: 10, evening: 16 } },
  { id: 'hula', name: 'Hula', kind: 'Streaming service', inventory: ['CTV', 'On-demand', 'Premium', 'Live'], floors: { daytime: 18, evening: 28 } },
  { id: 'ticktock', name: 'TickTock', kind: 'Short video app', inventory: ['In-app'], floors: { daytime: 6, evening: 10 } },
  { id: 'instantgram', name: 'InstantGram', kind: 'Photo and video app', inventory: ['In-app', 'Web'], floors: { daytime: 7, evening: 11 } },
  { id: 'soundify', name: 'Soundify', kind: 'Music and podcast app', inventory: ['In-app', 'Web'], floors: { daytime: 9, evening: 13 } },
  { id: 'daily-ledger', name: 'The New York Daily Ledger', kind: 'News site and app', inventory: ['Web', 'In-app'], floors: { daytime: 11, evening: 15 } },
  { id: 'vbn', name: 'VBN Media Corp', kind: 'TV network group', inventory: ['Linear', 'Live', 'CTV', 'Premium'], floors: { daytime: 20, evening: 32 } },
  { id: 'cbn', name: 'CBN', kind: 'TV network', inventory: ['Linear', 'Live', 'On-demand', 'FAST'], floors: { daytime: 19, evening: 30 } },
  { id: 'npn', name: 'NPN', kind: 'News network', inventory: ['Linear', 'Live', 'FAST', 'CTV'], floors: { daytime: 16, evening: 24 } },
]

export const GOOSE_PLUS = publishers[0]
