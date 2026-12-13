// The publisher's ad server, as a small web API. Today it runs on your computer.
// In piece 9 it moves to AWS, unchanged, behind AWS API Gateway and AWS Lambda.
import { campaigns } from './records.ts'
import { getCampaignForBuyer, getCampaignForSales } from './views.ts'

// Temporary: a shared key proves the caller is our app. In piece 9 this becomes
// short-lived credentials from Vercel OIDC, checked by AWS, so no key is stored.
const API_KEY = process.env.AD_SERVER_KEY ?? 'local-only-key'

type SupportCase = {
  caseId: string
  campaignId: string
  buyerId: string
  topic: string
  summary: string
  openedAt: string
  status: 'open' | 'closed'
}
// Kept in memory for now. Piece 5 gives cases a real database.
const supportCases = new Map<string, SupportCase>()

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

export async function handle(request: Request): Promise<Response> {
  if (request.headers.get('x-api-key') !== API_KEY) return json({ error: 'Not allowed' }, 401)
  const url = new URL(request.url)
  const parts = url.pathname.split('/').filter(Boolean)
  // Our app tells the ad server which buyer is asking. It takes that from the
  // buyer's login, never from anything typed in the chat.
  const buyerId = request.headers.get('x-buyer-id')

  // GET /buyer/campaigns: the signed-in buyer's own campaigns
  if (request.method === 'GET' && parts[0] === 'buyer' && parts[1] === 'campaigns' && !parts[2]) {
    if (!buyerId) return json({ error: 'Missing buyer' }, 400)
    return json(campaigns.filter((c) => c.buyerId === buyerId).map((c) => ({ id: c.id, name: c.name })))
  }
  // GET /buyer/campaigns/:id: one campaign, with secrets removed (the first layer)
  if (request.method === 'GET' && parts[0] === 'buyer' && parts[1] === 'campaigns' && parts[2]) {
    if (!buyerId) return json({ error: 'Missing buyer' }, 400)
    const campaign = getCampaignForBuyer(parts[2], buyerId)
    return campaign ? json(campaign) : json({ error: 'Not found' }, 404)
  }
  // GET /sales/campaigns/:id: full details, for the publisher's own team
  if (request.method === 'GET' && parts[0] === 'sales' && parts[1] === 'campaigns' && parts[2]) {
    const campaign = getCampaignForSales(parts[2])
    return campaign ? json(campaign) : json({ error: 'Not found' }, 404)
  }
  // POST /support-cases: opens a case once. Asking again with the same ID returns
  // the existing case instead of making a second one.
  if (request.method === 'POST' && parts[0] === 'support-cases') {
    const body = (await request.json()) as Omit<SupportCase, 'openedAt' | 'status'>
    if (!buyerId || !getCampaignForBuyer(body.campaignId, buyerId)) return json({ error: 'Not found' }, 404)
    const existing = supportCases.get(body.caseId)
    if (existing) return json({ ...existing, alreadyOpen: true })
    const opened: SupportCase = { ...body, buyerId, openedAt: new Date().toISOString(), status: 'open' }
    supportCases.set(body.caseId, opened)
    return json({ ...opened, alreadyOpen: false }, 201)
  }
  // GET /support-cases: every case, for the publisher's support team
  if (request.method === 'GET' && parts[0] === 'support-cases') return json([...supportCases.values()])

  return json({ error: 'Not found' }, 404)
}
