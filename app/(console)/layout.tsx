import Link from 'next/link'
import type { ReactNode } from 'react'
import { currentBuyer, myCampaigns } from '../../lib/console.ts'
import { TEST_BUYERS } from '../../lib/session.ts'
import { switchAccount } from '../actions.ts'
import { Shell } from './shell.tsx'

// A bare-bones Goose+ ad console, so the chat has a realistic home. Only
// Campaigns and Reports use real data; Inventory and Settings are placeholders.
export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const buyer = await currentBuyer()
  const campaignIds = (await myCampaigns(buyer.id)).map((c) => c.id)
  return (
    <Shell buyerId={buyer.id} campaignIds={campaignIds}>
      <header className="topbar">
        <strong>Goose+ Ads</strong>
        <nav>
          <Link href="/campaigns">Campaigns</Link>
          <Link href="/reports">Reports</Link>
          <Link href="/inventory">Inventory</Link>
          <Link href="/settings">Settings</Link>
        </nav>
        <form action={switchAccount} className="account">
          <label>
            Test account{' '}
            <select name="buyerId" defaultValue={buyer.id}>
              {TEST_BUYERS.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
          <button type="submit">Switch</button>
        </form>
      </header>
      <main className="page">{children}</main>
    </Shell>
  )
}
