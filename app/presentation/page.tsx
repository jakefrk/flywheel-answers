import { LINKS } from '../../lib/links.ts'

export const metadata = { title: 'Flywheel Answers · Presentation' }

// A customer-facing deck for Flywheel, as full-screen slides. Scroll, or use the
// arrow keys, space or Page Down: each slide snaps into place. No script needed.
export default function Presentation() {
  return (
    <main className="deck">
      <section className="slide title-slide">
        <p className="eyebrow">For Flywheel · from Vercel</p>
        <h1>Flywheel Answers</h1>
        <p className="big">“Why isn't my campaign spending?” answered in seconds, inside Flywheel, without exposing anyone else's data.</p>
        <p className="hint">Scroll or press ↓</p>
      </section>

      <section className="slide">
        <p className="eyebrow">1 · Why it matters</p>
        <h2>Unexplained under-delivery costs Flywheel money and trust</h2>
        <blockquote>“We were eligible 800,000 times, but I only see 568,000 impressions. Why?”</blockquote>
        <ul>
          <li>The answer is in Flywheel's records: every auction, every lost bid and the reason it was lost.</li>
          <li>Advertisers can't see those records directly. They hold other advertisers' bids and deals, and publishers' private rules.</li>
          <li>So every “why” becomes a support ticket, answered by hand. That's people cost for Flywheel, and days of waiting for the advertiser.</li>
          <li>While they wait, budget sits unspent. Unspent budget is revenue Flywheel and its publishers never book, and a reason to move spend elsewhere.</li>
        </ul>
      </section>

      <section className="slide">
        <p className="eyebrow">2 · Where Vercel fits</p>
        <h2>Flywheel's platform stays on AWS. Vercel adds the assistant beside it.</h2>
        <div className="arch">
          <div className="arch-box"><strong>Advertiser</strong><span>Flywheel's console in the browser</span></div>
          <span className="arch-arrow">→</span>
          <div className="arch-box vercel"><strong>Vercel · new</strong><span>Console and chat (Next.js)</span><span>The agent (Vercel AI SDK and eve)</span><span>Models through Vercel AI Gateway</span></div>
          <span className="arch-arrow">⇄</span>
          <div className="arch-box aws"><strong>Flywheel on AWS · existing</strong><span>Ad server and its auction records</span><span>Flywheel's API (AWS API Gateway, AWS Lambda)</span><span>Support cases (AWS DynamoDB)</span></div>
        </div>
        <ul className="fit">
          <li><strong>No migration.</strong> The ad server, its records and the support queue don't move or change.</li>
          <li><strong>Vercel owns what's new:</strong> the experience, the agent and the model calls, shipped on every Git push with a preview for each change.</li>
          <li><strong>The line between them is Flywheel's own API,</strong> so Flywheel's engineers decide exactly what the assistant can reach.</li>
        </ul>
      </section>

      <section className="slide">
        <p className="eyebrow">3 · Crossing the boundary</p>
        <h2>One question, from the browser to AWS and back, with no stored keys</h2>
        <ol className="hops">
          <li><span className="side vercel">Vercel</span><div><strong>Who is asking comes from the login,</strong> never from the chat. The agent is bound to that one advertiser.</div></li>
          <li><span className="side vercel">Vercel</span><div><strong>The agent picks a tool,</strong> such as “explain this campaign's delivery”. The model runs through Vercel AI Gateway, with spending limits and fallback between providers.</div></li>
          <li><span className="side vercel">Vercel</span><div><strong>Vercel OIDC gives the function a short-lived identity token</strong> for this project and environment.</div></li>
          <li><span className="side aws">AWS</span><div><strong>AWS STS trades it for temporary credentials</strong> in one role, which can call Flywheel's API and nothing else.</div></li>
          <li><span className="side aws">AWS</span><div><strong>Flywheel's API checks the signature</strong> (IAM auth), and the ad server returns only that advertiser's records, with other advertisers' details removed.</div></li>
          <li><span className="side vercel">Vercel</span><div><strong>The app checks again</strong> before the model sees anything, then the answer streams back to the console.</div></li>
          <li><span className="side aws">AWS</span><div><strong>If the advertiser approves a support case,</strong> it's written to DynamoDB once, even if they ask twice.</div></li>
        </ol>
      </section>

      <section className="slide">
        <p className="eyebrow">4 · What the advertiser sees</p>
        <h2>An assistant in the console that reads the records for them</h2>
        <ol className="steps">
          <li><strong>Ask in your own words.</strong> “Why is my Christmas campaign under-delivering?” or “Compare my Goose+ and ViewTube campaigns.”</li>
          <li><strong>It explains what you can fix first,</strong> with the exact cause: a bid under the evening floor, a media file that loads too slowly, a frequency cap set too tight.</li>
          <li><strong>Then what you can't,</strong> stated plainly, without guessing at reasons it isn't allowed to share.</li>
          <li><strong>When a person is needed, it offers a support case,</strong> and opens it only if you say yes, with Flywheel's numbers attached as evidence.</li>
        </ol>
      </section>

      <section className="slide">
        <p className="eyebrow">5 · The value</p>
        <h2>Faster answers, fewer tickets, more spend delivered</h2>
        <div className="value-grid">
          <div><strong>For advertisers</strong><p>An answer while they're still looking at the campaign, not after a ticket and a wait. And the fix they can make themselves, first.</p></div>
          <div><strong>For Flywheel's support team</strong><p>The routine “why” questions answer themselves. The cases that do arrive already carry the numbers, so nobody starts from scratch.</p></div>
          <div><strong>For Flywheel's business</strong><p>A problem fixed sooner is budget delivered instead of left unspent, which matters to advertisers, publishers and Flywheel.</p></div>
          <div><strong>For Flywheel's engineers</strong><p>No migration. The records stay on AWS, and models can be swapped or compared through one gateway, with spending limits.</p></div>
        </div>
      </section>

      <section className="slide">
        <p className="eyebrow">6 · Decisions and trade-offs</p>
        <h2>Three decisions, and what each one gives up</h2>
        <div className="decisions">
          <div>
            <strong>Code keeps the secrets, not the prompt.</strong>
            <p>Flywheel removes other advertisers' details before data ever leaves it, and the app checks again. Who is asking comes from the login, never from the chat. An instruction to the model is never the only safeguard.</p>
            <p className="given-up">Given up: the assistant can't answer some questions advertisers want answered, such as who outbid them. That's deliberate.</p>
          </div>
          <div>
            <strong>Flywheel stays on AWS. Vercel adds the assistant beside it.</strong>
            <p>The records and the support cases stay where they live today. Vercel reaches them over Flywheel's own API, signed with short-lived credentials.</p>
            <p className="given-up">Given up: two platforms to run, and one extra network hop per question.</p>
          </div>
          <div>
            <strong>A person approves anything that creates work for people.</strong>
            <p>The assistant offers a support case but opens one only after the advertiser says yes. Asking twice never creates a duplicate.</p>
            <p className="given-up">Given up: one extra click, in exchange for no surprise tickets.</p>
          </div>
        </div>
      </section>

      <section className="slide title-slide">
        <p className="eyebrow">Try it</p>
        <h2>You're an advertiser. Ask away.</h2>
        <div className="deck-links">
          <a href="/start">Open the demo</a>
          <a href={LINKS.repo} target="_blank" rel="noopener noreferrer">Code on GitHub</a>
        </div>
        <p className="note">Every company, publisher, campaign and number in the demo is made up.</p>
      </section>
    </main>
  )
}
