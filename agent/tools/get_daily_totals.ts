import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { getCampaign } from '../lib/ad-server.ts'
import { buyerFrom } from '../lib/buyer.ts'

export default defineTool({
  description: 'Get day-by-day numbers for one campaign: eligible opportunities, impressions, and losses by reason. Use it to see when a problem started or stopped.',
  inputSchema: z.object({ campaignId: z.string() }),
  label: { start: () => 'Looking at the daily numbers' },
  async execute({ campaignId }, ctx) {
    const campaign = await getCampaign(campaignId, buyerFrom(ctx))
    if (!campaign) return { error: 'No campaign with that ID belongs to this buyer.' }
    // Leave out reasons that never happened, to keep the model's input short.
    return campaign.daily.map((d) => ({
      date: d.date,
      eligible: d.eligible,
      impressions: d.impressions,
      lost: Object.fromEntries(Object.entries(d.lost).filter(([, n]) => n > 0)),
    }))
  },
})
