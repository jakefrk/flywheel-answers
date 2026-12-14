// What the console pages need: who's signed in, and their campaigns from Flywheel.
// The pages use the same client as the agent, with the same two layers of
// secret removal, so the console and the chat always show the same numbers.
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getCampaign, listCampaigns } from '../agent/lib/ad-server.ts'
import type { BuyerCampaign } from '../rules/types.ts'
import { COOKIE, TEST_BUYERS, verifyBuyer } from './session.ts'

export async function currentBuyer() {
  const buyerId = verifyBuyer((await cookies()).get(COOKIE)?.value)
  const buyer = TEST_BUYERS.find((b) => b.id === buyerId)
  if (!buyer) redirect('/start')
  return buyer
}

export async function myCampaigns(buyerId: string) {
  const list = (await listCampaigns(buyerId)) ?? []
  const campaigns = await Promise.all(list.map(({ id }) => getCampaign(id, buyerId)))
  return campaigns.filter((c): c is BuyerCampaign => c !== null)
}

export function totals(campaign: BuyerCampaign) {
  const eligible = campaign.daily.reduce((sum, d) => sum + d.eligible, 0)
  const impressions = campaign.daily.reduce((sum, d) => sum + d.impressions, 0)
  return {
    eligible,
    impressions,
    delivered: eligible ? Math.round((impressions / eligible) * 100) : 0,
    // What the buyer spent, at their own bid. Approximate: auctions can clear lower.
    spend: Math.round((impressions * campaign.bidCpm) / 1000),
  }
}

export const number = (n: number) => n.toLocaleString('en-US')
export const dollars = (n: number) => `$${n.toLocaleString('en-US')}`
