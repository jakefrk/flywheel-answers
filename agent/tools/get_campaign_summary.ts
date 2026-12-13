import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { summarize } from '../../rules/rules.ts'
import { getCampaign } from '../lib/ad-server.ts'
import { buyerFrom } from '../lib/buyer.ts'

export default defineTool({
  description:
    'Get the summary for one of the buyer\'s campaigns: how many opportunities were eligible, how many became impressions, and why the rest were lost, already ranked with fixable problems first. Start here for any "why isn\'t my campaign spending" question.',
  inputSchema: z.object({ campaignId: z.string().describe('For example HL-4878') }),
  label: { start: () => 'Checking the ad server' },
  async execute({ campaignId }, ctx) {
    const campaign = await getCampaign(campaignId, buyerFrom(ctx))
    if (!campaign) return { error: "No campaign with that ID belongs to this buyer." }
    // The math and the ranking come from code. The model only explains them.
    return { campaign: { id: campaign.id, name: campaign.name, bidCpm: campaign.bidCpm, floors: campaign.floors }, ...summarize(campaign) }
  },
})
