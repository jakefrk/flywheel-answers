// 400 made-up advertisers: 10 in each of 40 categories.
// Category names and IDs are from the IAB Tech Lab Ad Product Taxonomy 2.0 (CC BY 3.0).
// The advertisers are invented. Any match with a real company is a coincidence.

export type Advertiser = { id: string; name: string; categoryId: number; category: string; blocked: boolean }

// Category ID, category name, and words to build advertiser names from.
const categories: [number, string, string[]][] = [
  [1002, 'Alcohol', ['Brewing', 'Cellars', 'Distillery']],
  [1008, 'Culture and Fine Arts', ['Gallery', 'Museum', 'Arts Trust']],
  [1010, 'Business and Industrial', ['Logistics', 'Packaging', 'Industrial']],
  [1049, 'Cannabis', ['Botanicals', 'Dispensary', 'Greens']],
  [1058, 'Clothing and Accessories', ['Outerwear', 'Footwear', 'Tailoring']],
  [1075, 'Collectables and Antiques', ['Antiques', 'Coins', 'Auctions']],
  [1082, 'Computer Software', ['Software', 'Cloud', 'Systems']],
  [1088, 'Cosmetic Services', ['Salon', 'Dermatology', 'Spa']],
  [1097, 'Consumer Electronics', ['Audio', 'Devices', 'Displays']],
  [1123, 'Consumer Packaged Goods', ['Beverages', 'Snacks', 'Household']],
  [1259, 'Dating', ['Dating', 'Match Club', 'Singles']],
  [1263, 'Durable Goods', ['Appliances', 'Furniture', 'Mattresses']],
  [1291, 'Dieting and Weightloss', ['Meal Plans', 'Nutrition', 'Wellness']],
  [1295, 'Education and Careers', ['University', 'Online Learning', 'Careers']],
  [1315, 'Events and Performances', ['Theatre', 'Festivals', 'Live']],
  [1328, 'Family and Parenting', ['Baby', 'Family Co.', 'Childcare']],
  [1335, 'Finance and Insurance', ['Bank', 'Insurance', 'Credit Union']],
  [1355, 'Food and Beverage Services', ['Pizza', 'Coffee House', 'Grill']],
  [1361, 'Gambling', ['Casino', 'Sportsbook', 'Lottery']],
  [1368, 'Green/Eco', ['Solar', 'Compost', 'Renewables']],
  [1371, 'Gifts and Holiday Items', ['Gifts', 'Flowers', 'Candles']],
  [1378, 'Health and Medical Services', ['Clinics', 'Dental', 'Vision']],
  [1396, 'Home and Garden Services', ['Roofing', 'Landscaping', 'Plumbing']],
  [1416, 'Legal Services', ['Law', 'Legal', 'Attorneys']],
  [1419, 'Media', ['Radio', 'Magazine', 'Games']],
  [1443, 'Metals', ['Gold', 'Silver', 'Bullion']],
  [1448, 'Non-Fiat Currency', ['Coin Exchange', 'Wallet', 'Crypto']],
  [1452, 'Non-Profits', ['Foundation', 'Relief Fund', 'Conservancy']],
  [1460, 'Pet Ownership', ['Pet Food', 'Vet Care', 'Kennels']],
  [1467, 'Personal/Consumer Telecom', ['Wireless', 'Broadband', 'Mobile']],
  [1473, 'Pharmaceuticals', ['Pharma', 'Therapeutics', 'Laboratories']],
  [1474, 'Politics', ['for Senate', 'Voter Project', 'Action Committee']],
  [1482, 'Real Estate', ['Realty', 'Homes', 'Apartments']],
  [1487, 'Religion and Spirituality', ['Fellowship', 'Retreats', 'Chapel']],
  [1494, 'Retail', ['Markets', 'Department Stores', 'Outlet']],
  [1510, 'Fitness Activities', ['Gyms', 'Yoga', 'Cycling Studio']],
  [1524, 'Sporting Goods', ['Golf', 'Ski Supply', 'Athletics']],
  [1529, 'Travel and Tourism', ['Airways', 'Resorts', 'Cruises']],
  [1544, 'Tobacco', ['Cigars', 'Tobacco', 'Vapor']],
  [1551, 'Vehicles', ['Motors', 'Trucks', 'Auto Parts']],
]

const firstWords = [
  'Alderwick', 'Brackenford', 'Copperline', 'Dunmere', 'Elmstow', 'Fernhollow', 'Gladewick', 'Hollowmere',
  'Ivorydale', 'Junipeak', 'Kestrelby', 'Lanternwood', 'Marrowstone', 'Nettlebrook', 'Oakhurstle', 'Pebblemoor',
  'Quillhaven', 'Ravenholt', 'Saltmarch', 'Thistledown', 'Umberfield', 'Vellichor', 'Wrenfield', 'Yarrowgate',
  'Zephyrine', 'Ashgrove', 'Bluefinch', 'Cinderpath', 'Driftmoor', 'Emberlyn', 'Foxmantle', 'Goldenreed',
  'Hazelwyn', 'Inkwater', 'Jasperton', 'Kindlewood', 'Larchmoor', 'Moonharbor', 'Northwick', 'Orchardine',
]

const BLOCKED_CATEGORIES = [1049, 1544] // Cannabis and Tobacco
const toId = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')

export const advertisers: Advertiser[] = categories.flatMap(([categoryId, category, words], c) =>
  Array.from({ length: 10 }, (_, i) => {
    let name = `${firstWords[(c * 7 + i * 3) % firstWords.length]} ${words[i % words.length]}`
    let blocked = BLOCKED_CATEGORIES.includes(categoryId)
    // A streaming publisher won't run ads for rival streaming services, so part of Media is blocked.
    if (categoryId === 1419 && i >= 7) {
      name = `${firstWords[(c * 7 + i * 3) % firstWords.length]} Streaming`
      blocked = true
    }
    // The two advertisers in our main example.
    if (categoryId === 1058 && i === 0) name = 'Alder & Finch'
    if (categoryId === 1058 && i === 1) name = 'Larkspur Denim'
    return { id: toId(name), name, categoryId, category, blocked }
  }),
)
