// The test login. A real publisher would use its own sign-in (SSO, Auth.js,
// Clerk). What matters for the demo is the same: the buyer's identity comes from
// a signed cookie, which the browser can't forge, and never from the chat.
import { createHmac, timingSafeEqual } from 'node:crypto'

export const COOKIE = 'buyer_session'

// Test buyers, each showing a different case. These are made-up advertisers.
export const TEST_BUYERS = [
  { id: 'alder-finch', name: 'Alder & Finch', campaignId: 'HL-4878', shows: 'The main example: fixable problems first' },
  { id: 'quillhaven-gallery', name: 'Quillhaven Gallery', campaignId: 'HL-5013', shows: 'Many losses with no recorded reason' },
  { id: 'emberlyn-streaming', name: 'Emberlyn Streaming', campaignId: 'HL-5246', shows: 'A rival streaming service, not accepted here' },
  { id: 'junipeak-brewing', name: 'Junipeak Brewing', campaignId: 'HL-5003', shows: 'A small campaign that goes to support' },
] as const

function secret() {
  const value = process.env.SESSION_SECRET
  if (value) return value
  if (process.env.NODE_ENV === 'production' && !process.env.EVE_DEV) throw new Error('SESSION_SECRET is not set.')
  return 'local-only-secret'
}

const signature = (buyerId: string) => createHmac('sha256', secret()).update(buyerId).digest('base64url')

export function signBuyer(buyerId: string) {
  return `${buyerId}.${signature(buyerId)}`
}

// Returns the buyer ID only if the signature matches.
export function verifyBuyer(cookieValue: string | undefined): string | null {
  if (!cookieValue) return null
  const dot = cookieValue.lastIndexOf('.')
  const buyerId = cookieValue.slice(0, dot)
  const given = Buffer.from(cookieValue.slice(dot + 1))
  const expected = Buffer.from(signature(buyerId))
  return dot > 0 && given.length === expected.length && timingSafeEqual(given, expected) ? buyerId : null
}

export function cookieOptions() {
  return {
    httpOnly: true, // page scripts can't read it
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  }
}

export function readCookie(header: string | null, name: string) {
  for (const part of (header ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return undefined
}
