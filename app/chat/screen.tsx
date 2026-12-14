import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { COOKIE, TEST_BUYERS, verifyBuyer } from '../../lib/session.ts'
import { signOut } from '../actions.ts'
import { Chat } from './chat.tsx'

// Shared by /chat (a new conversation) and /chat/<id> (a saved one).
export async function ChatScreen({ sessionId }: { sessionId?: string }) {
  const buyerId = verifyBuyer((await cookies()).get(COOKIE)?.value)
  const buyer = TEST_BUYERS.find((b) => b.id === buyerId)
  if (!buyer) redirect('/')
  if (sessionId && !(await canOpen(sessionId))) return <NotFound name={buyer.name} />

  const examples = [
    `Campaign ${buyer.campaignId} isn't spending. Why?`,
    'What should I fix first?',
    'Which advertisers am I competing with?',
  ]
  return (
    <main className="narrow">
      <header className="top">
        <span>
          Goose+ · signed in as <strong>{buyer.name}</strong>
        </span>
        <span className="actions">
          <a href="/chat">New conversation</a>
          <form action={signOut}>
            <button className="link" type="submit">Sign out</button>
          </form>
        </span>
      </header>
      <Chat key={sessionId ?? 'new'} sessionId={sessionId} examples={examples} />
    </main>
  )
}

// The agent's own address comes from configuration, never from the request's Host
// header: a caller could set that to any server and make this one send it the cookie.
// On Vercel it's the production address: each deployment's own address sits behind
// Vercel's Deployment Protection, which would refuse this server-to-server call.
const AGENT_ORIGIN =
  process.env.APP_ORIGIN ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')

// Ask the agent whether this buyer may open the conversation before showing it.
// An empty POST prepares a session without sending anything. Vercel eve answers
// "no_active_session" to anyone who isn't a member, the same as for a conversation
// that doesn't exist, so a buyer can't tell someone else's conversation is real.
// Without this check the browser keeps retrying a stream it will never be allowed to read.
async function canOpen(sessionId: string) {
  const incoming = await headers()
  const response = await fetch(`${AGENT_ORIGIN}/eve/v1/session/${encodeURIComponent(sessionId)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: incoming.get('cookie') ?? '' },
    body: '{}',
    cache: 'no-store',
  })
  if (!response.ok) return false
  const { status } = (await response.json()) as { status?: string }
  return status !== undefined && status !== 'no_active_session'
}

function NotFound({ name }: { name: string }) {
  return (
    <main className="narrow">
      <p>
        Signed in as <strong>{name}</strong>. This conversation doesn't exist, or it belongs to someone else.
      </p>
      <a href="/chat">Start a new conversation</a>
    </main>
  )
}
