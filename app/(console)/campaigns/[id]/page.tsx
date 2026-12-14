import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCampaign } from '../../../../agent/lib/ad-server.ts'
import { currentBuyer, number, totals } from '../../../../lib/console.ts'

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const buyer = await currentBuyer()
  // Flywheel only returns the campaign if it belongs to this buyer.
  const campaign = await getCampaign((await params).id, buyer.id)
  if (!campaign) notFound()
  const t = totals(campaign)
  return (
    <>
      <p><Link href="/campaigns">← Campaigns</Link></p>
      <h1>{campaign.name}</h1>
      <p className="muted">
        {campaign.id} · bid ${campaign.bidCpm} CPM · {number(t.eligible)} eligible · {number(t.impressions)} impressions · {t.delivered}% delivered
      </p>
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
    </>
  )
}
