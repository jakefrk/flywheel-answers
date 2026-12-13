// How the agent talks to the publisher's ad server.
import { BUYER_REASONS, type BuyerCampaign, type LossReason } from '../../rules/types.ts'

const BASE_URL = process.env.AD_SERVER_URL ?? 'http://localhost:4100'
const API_KEY = process.env.AD_SERVER_KEY ?? 'local-only-key'

async function call(path: string, buyerId: string, init: RequestInit = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { 'x-api-key': API_KEY, 'x-buyer-id': buyerId, 'content-type': 'application/json' },
  })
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

export async function listCampaigns(buyerId: string): Promise<{ id: string; name: string }[]> {
  return (await call('/buyer/campaigns', buyerId)) ?? []
}

export async function getCampaign(campaignId: string, buyerId: string): Promise<BuyerCampaign | null> {
  const raw = await call(`/buyer/campaigns/${encodeURIComponent(campaignId)}`, buyerId)
  return raw ? onlyExpectedFields(raw) : null
}

export async function openCase(buyerId: string, body: { caseId: string; campaignId: string; topic: string; summary: string }) {
  return call('/support-cases', buyerId, { method: 'POST', body: JSON.stringify(body) })
}
