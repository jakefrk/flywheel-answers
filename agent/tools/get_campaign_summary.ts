import { defineTool } from 'eve/tools'
import { z } from 'zod'
import { summarize } from '../../rules/rules.ts'
import { getCampaign } from '../lib/ad-server.ts'
import { buyerFrom } from '../lib/buyer.ts'

// Prices reach the model already written as dollars, so it can't drop the "$".
const dollars = (amount: number) => `$${amount.toLocaleString('en-US')}`

export default defineTool({
  description:
    'Get the summary for one of the buyer\'s campaigns: how many opportunities were eligible, how many became impressions, and why the rest were lost, already ranked with fixable problems first. Start here for any "why isn\'t my campaign spending" question.',
  inputSchema: z.object({ campaignId: z.string().describe('For example HL-4878') }),
  label: { start: () => 'Checking the ad server' },
  async execute({ campaignId }, ctx) {
    const campaign = await getCampaign(campaignId, buyerFrom(ctx))
    if (!campaign) return { error: "No campaign with that ID belongs to this buyer." }
    // The math and the ranking come from code. The model only explains them.
    const summary = summarize(campaign)
    const { daytime, evening } = campaign.floors
    return {
      campaign: { id: campaign.id, name: campaign.name, bidCpm: dollars(campaign.bidCpm), floors: { daytime: dollars(daytime), evening: dollars(evening) } },
      ...summary,
      ...(summary.kind === 'explain' && { problems: summary.problems.map((p) => ({ ...p, unspent: dollars(p.unspent) })) }),
    }
  },
})
