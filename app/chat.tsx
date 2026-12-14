'use client'
import { useEffect, useRef, useState } from 'react'
import { useEveAgent } from 'eve/react'
import { openInteractions } from 'eve/events'
import Markdown from 'react-markdown'
import { LIMITS } from '../lib/limits.ts'
import remarkGfm from 'remark-gfm'

// What the buyer sees while a tool runs, by its state.
const DONE = new Set(['completed'])
const FAILED = new Set(['failed', 'rejected', 'cancelled'])

// Vercel eve's approval buttons say Approve and Deny. Buyers see what happens instead.
function buttonText(option: { id: string; label: string }) {
  const said = `${option.id} ${option.label}`.toLowerCase()
  if (said.includes('approve')) return 'Open the case'
  if (said.includes('deny') || said.includes('reject')) return 'Not now'
  return option.label
}

export function Chat({
  suggestions,
  sessionId,
  onNewSession,
}: {
  suggestions: string[]
  sessionId?: string
  onNewSession: (sessionId: string) => void
}) {
  const agent = useEveAgent({
    // A saved conversation replays from the start, including a reply still in progress.
    ...(sessionId && { initialSession: { sessionId, streamIndex: 0 }, resume: true }),
    // Remember a new conversation, so a reload brings it back.
    onSessionChange: (session) => {
      if (session && session.sessionId !== sessionId) onNewSession(session.sessionId)
    },
  })
  // The typed text, so Send can stay disabled while the box is empty.
  const [text, setText] = useState('')
  const resuming = agent.status === 'resuming'
  const busy = agent.status === 'busy'
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' })
  }, [agent.messages.length, busy])

  const ask = (text: string) => {
    if (text.trim() && !resuming) void agent.send(text.trim())
  }
  // Approvals waiting on the buyer, such as "Open a case with the support team?"
  const pending = openInteractions(agent.view).filter((i) => i.request.kind !== 'sign-in' && i.answer === undefined)

  return (
    <section className="chat">
      {agent.messages.length === 0 && !resuming && (
        <div className="examples">
          <p className="muted">Ask anything about your campaigns, in your own words. For example:</p>
          {/* Plain examples, not buttons: the visitor should feel free to ask anything. */}
          <ul className="samples">
            {suggestions.map((text) => (
              <li key={text}>
                <em>{text}</em>
              </li>
            ))}
          </ul>
        </div>
      )}

      {agent.messages.map((message) => (
        <article key={message.id} className={message.role === 'user' ? 'you' : 'agent'}>
          {message.parts.map((part, index) => {
            if (part.type === 'text')
              // Tables (for comparisons) come from remark-gfm. Markdown is rendered without raw HTML, so text the model repeats
              // from anywhere can't inject a script into the page.
              return message.role === 'user' ? <p key={part.id ?? index}>{part.text}</p> : <Markdown key={part.id ?? index} remarkPlugins={[remarkGfm]}>{part.text}</Markdown>
            if (part.type === 'tool' && part.kind !== 'control')
              return (
                <p key={part.callId} className="step">
                  {DONE.has(part.state) ? '✓' : FAILED.has(part.state) ? '✕' : '…'} {part.label}
                </p>
              )
            return null
          })}
        </article>
      ))}

      {pending.map(({ interactionId, request }) => (
        <fieldset key={interactionId} className="approval" disabled={resuming}>
          <p>{request.prompt}</p>
          {request.options?.map((option) => (
            <button key={option.id} onClick={() => void agent.respond([{ interactionId, optionId: option.id }])}>
              {buttonText(option)}
            </button>
          ))}
        </fieldset>
      ))}

      {busy && pending.length === 0 && <p className="muted">Working…</p>}
      {resuming && <p className="muted">Loading your conversation…</p>}
      {agent.error && <p className="error">{errorText(agent.error, Boolean(sessionId && agent.messages.length === 0))}</p>}
      <div ref={end} />

      <form
        className="ask"
        onSubmit={(event) => {
          event.preventDefault()
          ask(text)
          setText('')
        }}
      >
        <input
          name="message"
          placeholder="Ask about your campaigns"
          value={text}
          onChange={(event) => setText(event.target.value)}
          disabled={resuming}
          autoComplete="off"
          maxLength={LIMITS.maxMessageLength}
        />
        <button type="submit" disabled={resuming || !text.trim()}>
          Send
        </button>
      </form>
    </section>
  )
}

// Plain words for what went wrong, including the demo's own limits.
function errorText(error: unknown, missingConversation: boolean) {
  const text = String((error as { message?: string })?.message ?? error)
  if (/rate_limited|Too many requests|429/i.test(text))
    return `This demo allows ${LIMITS.perVisitorPerHour} questions an hour per visitor, to keep bots from running up the bill. Please try again a little later.`
  if (/message_too_long|413/.test(text)) return `Please keep questions under ${LIMITS.maxMessageLength} characters.`
  if (missingConversation) return 'This conversation could not be found.'
  return 'Something went wrong. Please try again.'
}
