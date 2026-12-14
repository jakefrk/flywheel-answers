import Link from 'next/link'
import { currentBuyer, myCampaigns, number, totals } from '../../../lib/console.ts'

export default async function CampaignsPage() {
  const buyer = await currentBuyer()
  const campaigns = await myCampaigns(buyer.id)
  return (
    <>
      <h1>Campaigns</h1>
      <p className="muted">{buyer.name} · Dec 1 to 10, 2026</p>
      <table>
        <thead>
          <tr><th>Campaign</th><th>ID</th><th>Bid</th><th>Eligible</th><th>Impressions</th><th>Delivered</th></tr>
        </thead>
        <tbody>
          {campaigns.map((c) => {
            const t = totals(c)
            return (
              <tr key={c.id}>
                <td><Link href={`/campaigns/${c.id}`}>{c.name}</Link></td>
                <td>{c.id}</td>
                <td>${c.bidCpm} CPM</td>
                <td>{number(t.eligible)}</td>
                <td>{number(t.impressions)}</td>
                <td>{t.delivered}%</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </>
  )
}
