import Link from 'next/link'
import { LINKS } from '../lib/links.ts'

// The first thing a reviewer sees: what this is, and the way into each part.
export default function Home() {
  return (
    <main className="landing">
      <div className="landing-inner">
        <p className="eyebrow">Vercel Solutions Architect take-home · Jake</p>
        <h1>Flywheel Answers</h1>
        <p className="landing-lead">
          An assistant inside Flywheel's advertiser console that tells an advertiser, in seconds, why a campaign isn't delivering and
          what to do about it, without ever revealing anything about other advertisers.
        </p>
        <div className="landing-grid">
          {/* The demo opens in this tab; the rest open beside it. */}
          <a className="landing-card primary" href="/start">
            <span className="landing-icon">▶</span>
            <strong>Try the demo</strong>
            <span>You're an advertiser. Ask about your campaigns.</span>
          </a>
          <Link className="landing-card" href={LINKS.presentation} target="_blank" rel="noopener">
            <span className="landing-icon">★</span>
            <strong>Presentation</strong>
            <span>Why it matters, where Vercel fits beside AWS, and the trade-offs.</span>
          </Link>
          <Link className="landing-card" href={LINKS.feedback} target="_blank" rel="noopener">
            <span className="landing-icon">✎</span>
            <strong>Product feedback</strong>
            <span>What it was like to build this on Vercel.</span>
          </Link>
          <a className="landing-card" href={LINKS.repo} target="_blank" rel="noopener noreferrer">
            <span className="landing-icon">{'</>'}</span>
            <strong>Code on GitHub</strong>
            <span>The full repo, with its history.</span>
          </a>
        </div>
        <p className="landing-foot">Every company, publisher, campaign and number in this demo is made up.</p>
      </div>
    </main>
  )
}
