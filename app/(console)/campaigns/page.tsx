import Link from 'next/link'
import { currentBuyer, dollars, myCampaigns, number, totals } from '../../../lib/console.ts'
import { Status, Tiles } from '../parts.tsx'

export default async function CampaignsPage() {
  const buyer = await currentBuyer()
  const campaigns = await myCampaigns(buyer.id)
  const all = campaigns.map((c) => ({ c, t: totals(c) }))
  const eligible = all.reduce((s, { t }) => s + t.eligible, 0)
  const impressions = all.reduce((s, { t }) => s + t.impressions, 0)
  const spend = all.reduce((s, { t }) => s + t.spend, 0)
  return (
    <>
      <div className="page-head">
        <h1>Campaigns</h1>
        <span className="muted">{buyer.name} · {campaigns.length} campaigns · Dec 1 to 10, 2026</span>
      </div>
      <Tiles
        items={[
          { label: 'Eligible opportunities', value: number(eligible) },
          { label: 'Impressions', value: number(impressions) },
          { label: 'Delivered', value: `${eligible ? Math.round((impressions / eligible) * 100) : 0}%`, note: 'of eligible' },
          { label: 'Spend', value: dollars(spend), note: 'at your bid' },
        ]}
      />
      <section className="card">
        <table>
          <thead>
            <tr><th>Campaign</th><th>Publisher</th><th>Inventory</th><th>Status</th><th>Bid</th><th>Eligible</th><th>Impressions</th><th>Delivered</th></tr>
          </thead>
          <tbody>
            {all.map(({ c, t }) => (
              <tr key={c.id}>
                <td>
                  <Link href={`/campaigns/${c.id}`}>{c.name}</Link>
                  <small className="muted block">{c.id}</small>
                </td>
                <td>{c.publisher}</td>
                <td>{c.inventory}</td>
                <td><Status delivered={t.delivered} /></td>
                <td>${c.bidCpm} CPM</td>
                <td>{number(t.eligible)}</td>
                <td>{number(t.impressions)}</td>
                <td>
                  <span className="meter"><span style={{ width: `${t.delivered}%` }} /></span> {t.delivered}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
