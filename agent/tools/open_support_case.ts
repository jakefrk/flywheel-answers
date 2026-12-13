import { defineTool } from 'eve/tools'
import { always } from 'eve/tools/approval'
import { z } from 'zod'
import { supportCaseId } from '../../rules/rules.ts'
import type { LossReason } from '../../rules/types.ts'
import { openCase } from '../lib/ad-server.ts'
import { buyerFrom } from '../lib/buyer.ts'

const topics = ['mediaFile', 'awaitingReview', 'belowFloor', 'bidTooLate', 'noBid', 'frequencyCap', 'higherBid', 'slotReserved',
  'publisherRule', 'categoryBlocked', 'experienceCap', 'neverPlayed', 'unknown', 'general'] as const

export default defineTool({
  description:
    "Open a case with the publisher's support team, with a short summary of what you already checked. Use it when the campaign is too small for a detailed answer, a large share of losses has no recorded reason, or the buyer asks for a person.",
  inputSchema: z.object({
    campaignId: z.string(),
    topic: z.enum(topics).describe('The loss reason this is about, or general'),
    summary: z.string().max(1000).describe('What you checked and found, for the support team'),
  }),
  label: { start: () => 'Opening a support case' },
  // The buyer confirms first. Vercel eve pauses the conversation until they answer,
  // and the pause survives restarts.
  approval: { request: always(), prompt: () => 'Open a case with the support team?' },
  async execute({ campaignId, topic, summary }, ctx) {
    const buyerId = buyerFrom(ctx)
    // The ID comes from the campaign and topic, so a second request for the same
    // problem, from anyone at this buyer, finds the first case instead.
    const caseId = supportCaseId(campaignId, topic as LossReason | 'general')
    const result = await openCase(buyerId, { caseId, campaignId, topic, summary })
    if (!result) return { error: 'No campaign with that ID belongs to this buyer.' }
    return result.alreadyOpen
      ? { alreadyOpen: true, openedAt: result.openedAt, note: 'Someone at your company already opened this case. Support will reply on it.' }
      : { alreadyOpen: false, caseId, note: 'Case opened. Support usually replies within one business day.' }
  },
})
