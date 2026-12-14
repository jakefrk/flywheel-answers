import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCampaign } from '../../../../agent/lib/ad-server.ts'
import { currentBuyer, dollars, number, totals } from '../../../../lib/console.ts'
import { DeliveryChart, Status, Tiles } from '../../parts.tsx'

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const buyer = await currentBuyer()
  // Flywheel only returns the campaign if it belongs to this buyer.
  const campaign = await getCampaign((await params).id, buyer.id)
  if (!campaign) notFound()
  const t = totals(campaign)
  return (
    <>
      <p className="crumb"><Link href="/campaigns">Campaigns</Link> / {campaign.id}</p>
      <div className="page-head">
        <h1>{campaign.name}</h1>
        <span className="muted">{campaign.publisher} · {campaign.inventory}</span>
        <Status delivered={t.delivered} />
      </div>
      <Tiles
        items={[
          { label: 'Bid', value: `$${campaign.bidCpm} CPM`, note: `Floor $${campaign.floors.daytime} day, $${campaign.floors.evening} evening` },
          { label: 'Eligible opportunities', value: number(t.eligible) },
          { label: 'Impressions', value: number(t.impressions) },
          { label: 'Delivered', value: `${t.delivered}%`, note: `${dollars(t.spend)} spent at your bid` },
        ]}
      />
      <section className="card">
        <DeliveryChart days={campaign.daily} />
      </section>
      <section className="card">
        <table>
          <thead>
            <tr><th>Date</th><th>Eligible</th><th>Impressions</th><th>Delivered</th></tr>
          </thead>
          <tbody>
            {campaign.daily.map((d) => (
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
