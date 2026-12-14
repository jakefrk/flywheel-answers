import { currentBuyer, myCampaigns, number } from '../../../lib/console.ts'
import { DeliveryChart, Tiles } from '../parts.tsx'

export default async function ReportsPage() {
  const buyer = await currentBuyer()
  const campaigns = await myCampaigns(buyer.id)
  const byDay = new Map<string, { eligible: number; impressions: number }>()
  for (const c of campaigns)
    for (const d of c.daily) {
      const day = byDay.get(d.date) ?? { eligible: 0, impressions: 0 }
      byDay.set(d.date, { eligible: day.eligible + d.eligible, impressions: day.impressions + d.impressions })
    }
  const days = [...byDay].map(([date, d]) => ({ date, ...d }))
  const best = days.reduce((a, b) => (b.impressions > a.impressions ? b : a), days[0])
  return (
    <>
      <div className="page-head">
        <h1>Reports</h1>
        <span className="muted">Daily delivery, all campaigns</span>
      </div>
      <Tiles
        items={[
          { label: 'Days reported', value: String(days.length) },
          { label: 'Average impressions a day', value: number(Math.round(days.reduce((s, d) => s + d.impressions, 0) / (days.length || 1))) },
          { label: 'Best day', value: best ? best.date.slice(5) : '-', note: best ? `${number(best.impressions)} impressions` : undefined },
        ]}
      />
      <section className="card">
        <DeliveryChart days={days} />
      </section>
      <section className="card">
        <table>
          <thead>
            <tr><th>Date</th><th>Eligible</th><th>Impressions</th><th>Delivered</th></tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date}>
                <td>{d.date}</td>
                <td>{number(d.eligible)}</td>
                <td>{number(d.impressions)}</td>
                <td>{d.eligible ? Math.round((d.impressions / d.eligible) * 100) : 0}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
