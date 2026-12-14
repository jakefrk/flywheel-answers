'use client'
import { usePathname } from 'next/navigation'
import { type ReactNode, useEffect, useState } from 'react'
import { canOpenConversation } from '../actions.ts'
import { Chat } from '../chat.tsx'

// Suggested questions follow the page you're on. Clicking one only fills the
// box, so you can rewrite it in your own words before sending.
function suggestionsFor(path: string, campaignIds: string[]) {
  const id = path.match(/^\/campaigns\/([^/]+)/)?.[1] ?? campaignIds[0] ?? 'my campaign'
  if (path.startsWith('/campaigns/'))
    return [
      `Why is ${id} under-delivering?`,
      `What should I fix first on ${id}?`,
      'Did my media files cost me impressions?',
      'Is my bid high enough for evenings?',
      'Which of these problems are still happening?',
    ]
  if (path.startsWith('/reports'))
    return [
      "Why isn't my delivery closer to 100%?",
      'Which problems are still happening?',
      'Which campaign is delivering the worst, and why?',
      'Did anything change partway through the month?',
      'How much of what I lost can I actually fix?',
    ]
  if (path.startsWith('/inventory'))
    return [
      'Do my media files meet the specs?',
      'Which of my campaigns bid under the floor?',
      'Which publishers have the highest floors?',
      'Would a different publisher work better for my budget?',
      'Why is evening more expensive?',
    ]
  return [
    `Why isn't ${id} spending?`,
    'How are my Goose+ campaigns doing compared to ViewTube?',
    'Which of my campaigns needs attention first?',
    'Are my media files costing me impressions anywhere?',
    'Which advertisers am I competing with?',
    'Can a person look at this?',
  ]
}

export function Shell({ buyerId, campaignIds, children }: { buyerId: string; campaignIds: string[]; children: ReactNode }) {
  // Open unless this visitor closed it.
  const [open, setOpen] = useState(true)
  const [welcome, setWelcome] = useState(false)
  const [sessionId, setSessionId] = useState<string>()
  const [ready, setReady] = useState(false)
  const [round, setRound] = useState(0)
  const saved = `flywheel-chat:${buyerId}`
  const path = usePathname()

  // Reopen this buyer's last conversation after a reload, but only once the
  // server confirms this buyer may open it.
  useEffect(() => {
    setOpen(localStorage.getItem('flywheel-chat-open') !== '0')
    setWelcome(localStorage.getItem('flywheel-welcome-seen') !== '1')
    const id = localStorage.getItem(saved)
    if (!id) return setReady(true)
    void canOpenConversation(id).then((ok) => {
      if (ok) setSessionId(id)
      else localStorage.removeItem(saved)
      setReady(true)
    })
  }, [saved])

  // "About this demo" in the top bar brings the welcome note back.
  useEffect(() => {
    const show = () => {
      setWelcome(true)
      toggle(true)
    }
    window.addEventListener('flywheel:welcome', show)
    return () => window.removeEventListener('flywheel:welcome', show)
  }, [])
  const closeWelcome = () => {
    setWelcome(false)
    localStorage.setItem('flywheel-welcome-seen', '1')
  }

  const toggle = (next: boolean) => {
    setOpen(next)
    localStorage.setItem('flywheel-chat-open', next ? '1' : '0')
  }
  const startOver = () => {
    localStorage.removeItem(saved)
    setSessionId(undefined)
    setRound((r) => r + 1)
  }

  return (
    <div className={open ? 'shell with-panel' : 'shell'}>
      {children}
 {welcome && (
        // Dims the console so the note and the chat are what a visitor sees first.
        <div className="scrim" onClick={closeWelcome} aria-hidden="true" />
      )}
      {welcome && (
        <div className="welcome" role="dialog" aria-label="Your intro to Jake's app">
          <span className="sticker">👋 Your intro to Jake's app</span>
          <button className="welcome-close" onClick={closeWelcome} aria-label="Close the intro">
            ×
          </button>
          <h2>Welcome to Flywheel Answers!</h2>
          <p className="lead">
            <strong>You are an advertiser.</strong> You buy ads through <strong>Flywheel</strong>, an ad platform that streaming
            services, apps and TV networks such as <strong>Goose+</strong>, <strong>Hula</strong> and <strong>ViewTube</strong> also use
            to sell and deliver their ads. Some of your campaigns aren't delivering everything you paid to reach, and you want to know
            why.
          </p>
          <p>
            👉 Ask the assistant on the right, in your own words. Its suggestions are the kinds of questions advertisers usually ask,
            but anything about your campaigns works. Try comparing two of them.
          </p>
          <p className="hint">
            💡 New to ad tech? Ask ChatGPT: <em>"What questions would an advertiser have about the performance of their campaigns?"</em>{' '}
            Then bring them here.
          </p>
          <p className="small">
            Each test account in the top bar tells a different story. All companies and numbers are made up.
          </p>
        </div>
      )}
      {!open && (
        <button className="launcher" onClick={() => toggle(true)}>
          Ask Flywheel
        </button>
      )}
      {/* Kept mounted while closed, so a reply in progress isn't cut off. */}
      <aside className="panel" hidden={!open} aria-label="Flywheel Answers">
        <header>
          <strong>Flywheel Answers</strong>
          <span>
            <button className="link" onClick={startOver}>New conversation</button>
            <button className="link close" onClick={() => toggle(false)} aria-label="Close">×</button>
          </span>
        </header>
        {ready && (
          <Chat
            key={`${round}:${sessionId ?? 'new'}`}
            sessionId={sessionId}
            suggestions={suggestionsFor(path, campaignIds)}
            onNewSession={(id) => localStorage.setItem(saved, id)}
          />
        )}
      </aside>
    </div>
  )
}
