import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { listCampaigns } from '../lib/ad-server.ts'
import { buyerFrom } from '../lib/buyer.ts'

export default defineTool({
  description: "List the signed-in buyer's campaigns, with their IDs.",
  inputSchema: z.object({}),
  label: { start: () => 'Finding your campaigns' },
  async execute(_input, ctx) {
    return listCampaigns(buyerFrom(ctx))
  },
})
