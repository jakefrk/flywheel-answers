import type { ReactNode } from 'react'
import { currentBuyer, myCampaigns } from '../../lib/console.ts'
import { LINKS } from '../../lib/links.ts'
import { TEST_BUYERS } from '../../lib/session.ts'
import { switchAccount } from '../actions.ts'
import { AboutButton, Nav } from './nav.tsx'
import { Shell } from './shell.tsx'

// Flywheel's advertiser console, so the chat has a realistic home. Campaigns and Reports
// use real Flywheel data; Inventory and Settings are placeholders.
export default async function ConsoleLayout({ children }: { children: ReactNode }) {
  const buyer = await currentBuyer()
  const campaignIds = (await myCampaigns(buyer.id)).map((c) => c.id)
  return (
    <Shell buyerId={buyer.id} campaignIds={campaignIds}>
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">F</span>
          <span>
            <strong>Flywheel</strong>
            <small>Advertiser console</small>
          </span>
        </div>
        <Nav />
        {/* The rest of the submission, each in a new tab. */}
        <nav className="extras" aria-label="About this submission">
          <a href={LINKS.presentation} target="_blank" rel="noopener" title="Presentation"><span>★</span> Presentation</a>
          <a href={LINKS.feedback} target="_blank" rel="noopener" title="Product feedback"><span>✎</span> Feedback</a>
          <a href={LINKS.repo} target="_blank" rel="noopener noreferrer" title="Code on GitHub"><span>{'</>'}</span> GitHub</a>
        </nav>
        <p className="sidebar-foot">11 publishers · all made up</p>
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
