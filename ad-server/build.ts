// Small helpers shared by the main example and the generated campaigns.
import type { Issue } from './records.ts'
import { reasonNames, type LossReason } from './reasons.ts'

export const FLOORS = { daytime: 14, evening: 22 }
export const dates = Array.from({ length: 10 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`)
export const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0)

export const noLosses = () => Object.fromEntries(reasonNames.map((r) => [r, 0])) as Record<LossReason, number>

export function buildIssue(
  campaignNumber: number,
  reason: LossReason,
  countPerDay: number[],
  bidCpm: number,
  cause: string,
  confidential?: Issue['confidential'],
): Issue {
  const days = dates.filter((_, i) => countPerDay[i] > 0)
  const firstSeen = days[0]
  const lastSeen = days[days.length - 1]
  const minute = String((campaignNumber * 7) % 60).padStart(2, '0')
  return {
    reason,
    count: sum(countPerDay),
    firstSeen,
    lastSeen,
    cause,
    samples: [
      { id: `bid-${campaignNumber}-${reason}-1`, time: `${firstSeen}T20:${minute}:08Z`, bidCpm },
      { id: `bid-${campaignNumber}-${reason}-2`, time: `${lastSeen}T21:${minute}:41Z`, bidCpm },
    ],
    ...(confidential && { confidential }),
  }
}
