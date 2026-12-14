import type { ReactNode } from 'react'
import { currentBuyer, myCampaigns } from '../../lib/console.ts'
import { TEST_BUYERS } from '../../lib/session.ts'
import { switchAccount } from '../actions.ts'
import { AboutButton, Nav } from './nav.tsx'
import { Shell } from './shell.tsx'

// A Goose+ ad console, so the chat has a realistic home. Campaigns and Reports
// use real Flywheel data; Inventory and Settings are placeholders.
export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const buyer = await currentBuyer()
  const campaignIds = (await myCampaigns(buyer.id)).map((c) => c.id)
  return (
    <Shell buyerId={buyer.id} campaignIds={campaignIds}>
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">G+</span>
          <span>
            <strong>Goose+ Ads</strong>
            <small>powered by Flywheel</small>
          </span>
        </div>
        <Nav />
        <p className="sidebar-foot">XYZ Media Corp</p>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <AboutButton />
          <form action={switchAccount} className="account">
            <label>
              <span>Test account</span>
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
      </div>
    </Shell>
  )
}
