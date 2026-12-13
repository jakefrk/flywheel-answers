import { defineAgent } from 'eve'
import { defineDynamic } from 'eve/models'
import { LONG_TAIL_LIMIT } from '../rules/rules.ts'
import { getCampaign, listCampaigns } from './lib/ad-server.ts'
import { buyerFrom } from './lib/buyer.ts'

const SMALL = 'anthropic/claude-haiku-5.5'
const STRONG = 'anthropic/claude-sonnet-5.5'
// If the main model fails, Vercel AI Gateway tries this one, from a different company.
const BACKUP = 'openai/gpt-6.2-sol'

// Decision: code picks the model, by the buyer's campaigns. Buyers whose campaigns
// are all in the long tail get the small model, since they're sent to support anyway.
// Anyone with a campaign worth investigating gets the strong model.
async function modelForBuyer(buyerId: string) {
  for (const { id } of await listCampaigns(buyerId)) {
    const campaign = await getCampaign(id, buyerId)
    if (campaign && campaign.daily.reduce((sum, d) => sum + d.eligible, 0) >= LONG_TAIL_LIMIT) return STRONG
  }
  return SMALL
}

export default defineAgent({
  // These are the only tools: no shell, files or web access. An agent that can't
  // run commands can't be talked into running one.
  defaultTools: false,
  model: defineDynamic(async (ctx) => {
    let buyerId: string
    try {
      buyerId = buyerFrom(ctx)
    } catch {
      return SMALL
    }
    // Decide once per conversation, not on every message.
    const model = await ctx.memo(ctx.session.id, () => modelForBuyer(buyerId))
    return { model, modelOptions: { providerOptions: { gateway: { models: [BACKUP] } } } }
  }),
})
