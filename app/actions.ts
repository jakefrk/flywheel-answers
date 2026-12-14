'use server'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { COOKIE, cookieOptions, signBuyer, TEST_BUYERS } from '../lib/session.ts'

// The "Test account" menu. Only the listed test buyers can be chosen.
export async function switchAccount(formData: FormData) {
  const buyerId = String(formData.get('buyerId'))
  if (!TEST_BUYERS.some((b) => b.id === buyerId)) redirect('/campaigns')
  ;(await cookies()).set(COOKIE, signBuyer(buyerId), cookieOptions())
  redirect('/campaigns')
}

// The agent's own address comes from configuration, never from the request's Host
// header: a caller could set that to any server and make this one send it the cookie.
// On Vercel it's the production address: each deployment's own address sits behind
// Vercel's Deployment Protection, which would refuse this server-to-server call.
const AGENT_ORIGIN =
  process.env.APP_ORIGIN ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')

// Before the chat panel reopens a saved conversation, ask the agent whether this
// buyer may. An empty POST prepares a session without sending anything. Vercel eve
// answers "no_active_session" to anyone who isn't a member, the same as for a
// conversation that doesn't exist. Without this check the browser keeps retrying
// a stream it will never be allowed to read.
export async function canOpenConversation(sessionId: string) {
  if (!/^[\w-]{1,100}$/.test(sessionId)) return false
  const response = await fetch(`${AGENT_ORIGIN}/eve/v1/session/${encodeURIComponent(sessionId)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: (await headers()).get('cookie') ?? '' },
    body: '{}',
    cache: 'no-store',
  })
  if (!response.ok) return false
  const { status } = (await response.json()) as { status?: string }
  return status !== undefined && status !== 'no_active_session'
}
