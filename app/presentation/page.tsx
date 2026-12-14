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
        <p className="eyebrow">1 · The problem</p>
        <h2>Advertisers can't see why their money isn't being spent</h2>
        <blockquote>“We were eligible 800,000 times, but I only see 568,000 impressions. Why?”</blockquote>
        <ul>
          <li>The answer is in Flywheel's records: every auction, every lost bid and the reason it was lost.</li>
          <li>But advertisers can't see those records directly. They hold other advertisers' bids and deals, and publishers' private rules.</li>
          <li>So every “why” becomes a support ticket. Someone at Flywheel digs through the records, removes what can't be shared, and writes back.</li>
          <li>While they wait, the budget sits unspent, and some of it was lost to problems the advertiser could have fixed in minutes.</li>
        </ul>
      </section>

      <section className="slide">
        <p className="eyebrow">2 · The solution</p>
        <h2>An assistant in the console that reads the records for them</h2>
        <ol className="steps">
          <li><strong>Ask in your own words.</strong> “Why is my Christmas campaign under-delivering?” or “Compare my Goose+ and ViewTube campaigns.”</li>
          <li><strong>It reads only your campaigns</strong> from Flywheel, with everything about other advertisers already removed.</li>
          <li><strong>It explains what you can fix first,</strong> with the exact cause: a bid under the evening floor, a media file that loads too slowly, a frequency cap set too tight.</li>
          <li><strong>Then what you can't,</strong> stated plainly, without guessing at reasons it isn't allowed to share.</li>
          <li><strong>When a person is needed, it offers a support case,</strong> and opens it only if you say yes, with Flywheel's numbers attached as evidence.</li>
        </ol>
      </section>

      <section className="slide">
        <p className="eyebrow">How it's built</p>
        <h2>Vercel adds the assistant. Flywheel stays where it is.</h2>
        <div className="arch">
          <div className="arch-box"><strong>Advertiser</strong><span>Flywheel console in the browser</span></div>
          <span className="arch-arrow">→</span>
          <div className="arch-box vercel"><strong>Vercel</strong><span>Next.js console and chat</span><span>The agent: Vercel AI SDK and eve</span><span>Models through Vercel AI Gateway</span></div>
          <span className="arch-arrow">→</span>
          <div className="arch-box aws"><strong>Flywheel on AWS</strong><span>Ad server records, unchanged</span><span>Support cases</span></div>
        </div>
        <p className="note">Vercel signs in to AWS with short-lived credentials (Vercel OIDC). No AWS keys are stored anywhere.</p>
      </section>

      <section className="slide">
        <p className="eyebrow">3 · The value</p>
        <h2>Faster answers, fewer tickets, more spend delivered</h2>
        <div className="value-grid">
          <div><strong>For advertisers</strong><p>An answer while they're still looking at the campaign, not after a ticket and a wait. And the fix they can make themselves, first.</p></div>
          <div><strong>For Flywheel's support team</strong><p>The routine “why” questions answer themselves. The cases that do arrive already carry the numbers, so nobody starts from scratch.</p></div>
          <div><strong>For Flywheel's business</strong><p>A problem fixed sooner is budget delivered instead of left unspent, which matters to advertisers, publishers and Flywheel.</p></div>
          <div><strong>For Flywheel's engineers</strong><p>No migration. The records stay on AWS, and models can be swapped or compared through one gateway, with spending limits.</p></div>
        </div>
      </section>

      <section className="slide">
        <p className="eyebrow">4 · Decisions and trade-offs</p>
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
