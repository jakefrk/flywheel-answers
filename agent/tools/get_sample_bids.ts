import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { getCampaign } from '../lib/ad-server.ts'
import { buyerFrom } from '../lib/buyer.ts'

export default defineTool({
  description: 'Get example bids for one loss reason in a campaign, as evidence the buyer can pass to their creative team or to support.',
  inputSchema: z.object({ campaignId: z.string(), reason: z.string().describe('A loss reason from the summary, such as mediaFile') }),
  label: { start: () => 'Pulling example bids' },
  async execute({ campaignId, reason }, ctx) {
    const campaign = await getCampaign(campaignId, buyerFrom(ctx))
    if (!campaign) return { error: 'No campaign with that ID belongs to this buyer.' }
    return campaign.issues.filter((i) => i.reason === reason).map((i) => ({ cause: i.cause, samples: i.samples }))
  },
})
