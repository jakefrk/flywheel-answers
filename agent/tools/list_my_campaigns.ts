import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { listCampaigns } from '../lib/ad-server.ts'
import { buyerFrom } from '../lib/buyer.ts'

export default defineTool({
  description:
    "List the signed-in buyer's campaigns with their totals: ID, name, publisher, inventory type (CTV, Web, In-app, Live, On-demand, Premium, Linear, FAST), bid, eligible opportunities, impressions and the share delivered. Use it to find a campaign, or to compare campaigns before looking at one in detail.",
  inputSchema: z.object({}),
  label: { start: () => 'Finding your campaigns' },
  async execute(_input, ctx) {
    // Totals only. The detail for one campaign comes from get_campaign_summary.
    return (await listCampaigns(buyerFrom(ctx))).map((c) => {
      const eligible = c.daily.reduce((sum, d) => sum + d.eligible, 0)
      const impressions = c.daily.reduce((sum, d) => sum + d.impressions, 0)
      return {
        id: c.id,
        name: c.name,
        publisher: c.publisher,
        inventory: c.inventory,
        bidCpm: `$${c.bidCpm}`,
        eligible,
        impressions,
        delivered: `${eligible ? Math.round((impressions / eligible) * 100) : 0}%`,
      }
    })
  },
})
