// Flywheel, the publisher's ad server, as a small web API. The same code runs on
// your computer (serve.ts) and on AWS Lambda behind AWS API Gateway (lambda.ts).
import { type CaseStore, dynamoStore, memoryStore, type SupportCase } from './cases.ts'
import { campaigns } from './records.ts'
import { getCampaignForBuyer, getCampaignForSales } from './views.ts'

// On your computer only: a shared key proves the caller is our app. On AWS there's
// no key. AWS API Gateway checks a signature from short-lived AWS credentials,
// which our Vercel project gets through Vercel OIDC, before the request arrives here.
const API_KEY = process.env.AD_SERVER_KEY ?? 'local-only-key'

const store: CaseStore = process.env.CASES_TABLE
  ? dynamoStore(process.env.CASES_TABLE, process.env.AWS_REGION ?? 'us-east-2')
  : memoryStore()

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

// Local entry point: check the key, then answer.
export async function handle(request: Request): Promise<Response> {
  if (request.headers.get('x-api-key') !== API_KEY) return json({ error: 'Not allowed' }, 401)
  return route(request)
}

// Answers a request from a caller that has already been checked: by the key
// above, or by AWS API Gateway on AWS.
export async function route(request: Request): Promise<Response> {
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
    const body = (await request.json()) as Pick<SupportCase, 'caseId' | 'campaignId' | 'topic' | 'summary'>
    const campaign = buyerId ? getCampaignForBuyer(body.campaignId, buyerId) : null
    if (!buyerId || !campaign) return json({ error: 'Not found' }, 404)
    const { created, supportCase } = await store.createOnce({
      caseId: String(body.caseId),
      campaignId: campaign.id,
      buyerId,
      topic: String(body.topic),
      summary: String(body.summary).slice(0, 1000),
      evidence: evidenceFor(campaign),
      openedAt: new Date().toISOString(),
      status: 'open',
    })
    return json({ ...supportCase, alreadyOpen: !created }, created ? 201 : 200)
  }
  // GET /support-cases: every case, for the publisher's support team
  if (request.method === 'GET' && parts[0] === 'support-cases') return json(await store.list())

  return json({ error: 'Not found' }, 404)
}

// The numbers behind a case, totalled from the buyer's own view of the campaign,
// so a case never holds anything the buyer wasn't allowed to see.
function evidenceFor(campaign: NonNullable<ReturnType<typeof getCampaignForBuyer>>): SupportCase['evidence'] {
  const lostByReason: Record<string, number> = {}
  let eligible = 0
  let impressions = 0
  for (const day of campaign.daily) {
    eligible += day.eligible
    impressions += day.impressions
    for (const [reason, count] of Object.entries(day.lost)) lostByReason[reason] = (lostByReason[reason] ?? 0) + Number(count)
  }
  return { eligible, impressions, lostByReason }
}
