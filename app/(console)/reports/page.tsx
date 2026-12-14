import { currentBuyer, myCampaigns, number } from '../../../lib/console.ts'

export default async function ReportsPage() {
  const buyer = await currentBuyer()
  const campaigns = await myCampaigns(buyer.id)
  const days = new Map<string, { eligible: number; impressions: number }>()
  for (const c of campaigns)
    for (const d of c.daily) {
      const day = days.get(d.date) ?? { eligible: 0, impressions: 0 }
      days.set(d.date, { eligible: day.eligible + d.eligible, impressions: day.impressions + d.impressions })
    }
  return (
    <>
      <h1>Reports</h1>
      <p className="muted">Daily delivery, all campaigns</p>
      <table>
        <thead>
          <tr><th>Date</th><th>Eligible</th><th>Impressions</th><th>Delivered</th></tr>
        </thead>
        <tbody>
          {[...days].map(([date, d]) => (
            <tr key={date}>
              <td>{date}</td>
              <td>{number(d.eligible)}</td>
              <td>{number(d.impressions)}</td>
              <td>{d.eligible ? Math.round((d.impressions / d.eligible) * 100) : 0}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
