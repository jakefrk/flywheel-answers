// How the agent talks to Flywheel, the publisher's ad server.
import { getVercelOidcToken } from '@vercel/oidc'
import { AwsClient } from 'aws4fetch'
import { BUYER_REASONS, type BuyerCampaign, type LossReason } from '../../rules/types.ts'

// On AWS: Flywheel's address and the AWS role our Vercel project may take on.
// Neither is a secret. Without them, we use the local pretend ad server and its key.
const FLYWHEEL_URL = process.env.FLYWHEEL_URL
const FLYWHEEL_ROLE_ARN = process.env.FLYWHEEL_ROLE_ARN
const REGION = process.env.FLYWHEEL_REGION ?? 'us-east-2'
const LOCAL_URL = process.env.AD_SERVER_URL ?? 'http://localhost:4100'
const LOCAL_KEY = process.env.AD_SERVER_KEY ?? 'local-only-key'

// Vercel OIDC: Vercel gives this project a signed token saying "I am project
// flywheel-answers". AWS STS checks it and returns AWS keys that expire within the
// hour. No AWS password is stored anywhere in Vercel.
let cached: { client: AwsClient; expires: number } | undefined
async function awsClient() {
  if (cached && cached.expires > Date.now() + 5 * 60_000) return cached.client
  const params = new URLSearchParams({
    Action: 'AssumeRoleWithWebIdentity',
    Version: '2011-06-15',
    RoleArn: FLYWHEEL_ROLE_ARN!,
    RoleSessionName: 'flywheel-answers',
    WebIdentityToken: await getVercelOidcToken(),
    DurationSeconds: '3600',
  })
  const response = await fetch(`https://sts.${REGION}.amazonaws.com/`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
    body: params,
  })
  if (!response.ok) throw new Error(`AWS refused our Vercel identity (${response.status}).`)
  const { AccessKeyId, SecretAccessKey, SessionToken, Expiration } = (await response.json())
    .AssumeRoleWithWebIdentityResponse.AssumeRoleWithWebIdentityResult.Credentials
  const client = new AwsClient({ accessKeyId: AccessKeyId, secretAccessKey: SecretAccessKey, sessionToken: SessionToken, region: REGION, service: 'execute-api' })
  // The expiry comes as seconds since 1970 or as a date, depending on the format.
  const expires = typeof Expiration === 'number' ? Expiration * 1000 : Date.parse(Expiration)
  cached = { client, expires: Number.isFinite(expires) ? expires : Date.now() + 30 * 60_000 }
  return client
}

async function call(path: string, buyerId: string, init: RequestInit = {}) {
  const headers = { 'x-buyer-id': buyerId, 'content-type': 'application/json' }
  const response =
    FLYWHEEL_URL && FLYWHEEL_ROLE_ARN
      ? // Signed with the short-lived AWS keys. AWS API Gateway checks the signature.
        await (await awsClient()).fetch(`${FLYWHEEL_URL}${path}`, { ...init, headers })
      : await fetch(`${LOCAL_URL}${path}`, { ...init, headers: { ...headers, 'x-api-key': LOCAL_KEY } })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`The ad server answered ${response.status}. Try again shortly.`)
  return response.json()
}

// A reason we don't recognize is counted as notAvailable, never passed through.
// If the ad server ever sends a new publisher-only reason by mistake, it stays hidden.
const asBuyerReason = (reason: unknown): LossReason =>
  BUYER_REASONS.includes(reason as LossReason) ? (reason as LossReason) : 'notAvailable'

function lostByReason(lost: Record<string, unknown>) {
  const shown: Partial<Record<LossReason, number>> = {}
  for (const [reason, count] of Object.entries(lost)) {
    const key = asBuyerReason(reason)
    shown[key] = (shown[key] ?? 0) + Number(count)
  }
  return shown
}

// The second layer of protection. The ad server already removed secrets, but we
// still copy over only the fields we expect. Anything new or unexpected is dropped
// before the model can see it, even if the ad server starts sending more.
export function onlyExpectedFields(raw: any): BuyerCampaign {
  return {
    id: String(raw.id),
    buyerName: String(raw.buyerName),
    category: String(raw.category),
    name: String(raw.name),
    publisher: String(raw.publisher ?? ''),
    inventory: String(raw.inventory ?? ''),
    bidCpm: Number(raw.bidCpm),
    floors: { daytime: Number(raw.floors.daytime), evening: Number(raw.floors.evening) },
    daily: raw.daily.map((d: any) => ({ date: String(d.date), eligible: Number(d.eligible), impressions: Number(d.impressions), lost: lostByReason(d.lost) })),
    issues: raw.issues.map((i: any) => {
      const reason = asBuyerReason(i.reason)
      // For notAvailable we write our own wording and drop examples, whatever arrived.
      const hidden = reason === 'notAvailable'
      return {
        reason,
        count: Number(i.count),
        firstSeen: String(i.firstSeen),
        lastSeen: String(i.lastSeen),
        cause: hidden ? "Not available to this campaign, for reasons on the publisher's side." : String(i.cause),
        samples: hidden ? [] : i.samples.map((s: any) => ({ id: String(s.id), time: String(s.time), bidCpm: Number(s.bidCpm) })),
      }
    }),
  }
}

// All of the buyer's campaigns in one call, each through the same field allowlist.
export async function listCampaigns(buyerId: string): Promise<BuyerCampaign[]> {
  const raw = await call('/buyer/campaigns', buyerId)
  return Array.isArray(raw) ? raw.map(onlyExpectedFields) : []
}

export async function getCampaign(campaignId: string, buyerId: string): Promise<BuyerCampaign | null> {
  const raw = await call(`/buyer/campaigns/${encodeURIComponent(campaignId)}`, buyerId)
  return raw ? onlyExpectedFields(raw) : null
}

export async function openCase(buyerId: string, body: { caseId: string; campaignId: string; topic: string; summary: string }) {
  return call('/support-cases', buyerId, { method: 'POST', body: JSON.stringify(body) })
}
