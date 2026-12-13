// How the agent talks to the publisher's ad server.
import type { BuyerCampaign } from '../../rules/types.ts'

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

// The second layer of protection. The ad server already removed secrets, but we
// still copy over only the fields we expect. Anything new or unexpected is dropped
// before the model can see it, even if the ad server starts sending more.
function onlyExpectedFields(raw: any): BuyerCampaign {
  return {
    id: String(raw.id),
    buyerName: String(raw.buyerName),
    category: String(raw.category),
    name: String(raw.name),
    bidCpm: Number(raw.bidCpm),
    floors: { daytime: Number(raw.floors.daytime), evening: Number(raw.floors.evening) },
    daily: raw.daily.map((d: any) => ({ date: String(d.date), eligible: Number(d.eligible), impressions: Number(d.impressions), lost: { ...d.lost } })),
    issues: raw.issues.map((i: any) => ({
      reason: i.reason,
      count: Number(i.count),
      firstSeen: String(i.firstSeen),
      lastSeen: String(i.lastSeen),
      cause: String(i.cause),
      samples: i.samples.map((s: any) => ({ id: String(s.id), time: String(s.time), bidCpm: Number(s.bidCpm) })),
    })),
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
