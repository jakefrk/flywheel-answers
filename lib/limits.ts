// Limits on the public demo's chat, so bots can't run up the model bill.
//
// Counts are kept in memory, per running instance of the agent. That stops one
// visitor or script hammering the chat, but it isn't a global count: a second
// instance starts from zero. The hard ceiling on cost is the spending cap on
// Vercel AI Gateway; a shared store (or a Vercel Firewall rate-limit rule) would
// be the next step for a real product.

export const LIMITS = {
  // CHAT_LIMIT_PER_HOUR lowers it for testing. In the browser it's unset, so 20.
  perVisitorPerHour: Number(process.env.CHAT_LIMIT_PER_HOUR) || 20,
  allVisitorsPerHour: 300,
  maxMessageLength: 500,
}

const HOUR = 60 * 60 * 1000
const windows = new Map<string, { start: number; count: number }>()

// Counts one message for `key` and says whether it's over `max` this hour.
export function overLimit(key: string, max: number, now = Date.now()): boolean {
  const w = windows.get(key)
  if (!w || now - w.start >= HOUR) {
    windows.set(key, { start: now, count: 1 })
    if (windows.size > 10_000) windows.clear() // never let the map grow without bound
    return false
  }
  w.count += 1
  return w.count > max
}

// Vercel sets x-forwarded-for to the visitor's real address, replacing anything
// the visitor sent, so it can't be faked to dodge the limit.
let reported = false

export function visitorOf(request: Request): string {
  // Once per instance, log which header identified the visitor (never the address itself),
  // so we can confirm in Vercel's logs that visitors are told apart.
  if (!reported) {
    reported = true
    const source = request.headers.get('x-forwarded-for') ? 'x-forwarded-for' : request.headers.get('x-real-ip') ? 'x-real-ip' : 'none'
    console.log(`chat limits: visitor identified by ${source}`)
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip')
  return ip || 'unknown'
}

// The text of a message, and whether it's within the limits. Only text is accepted.
export function checkMessage(message: string | readonly { type: string; text?: string }[]): 'ok' | 'too_long' | 'not_text' {
  if (typeof message === 'string') return message.length > LIMITS.maxMessageLength ? 'too_long' : 'ok'
  if (message.some((part) => part.type !== 'text')) return 'not_text'
  const length = message.reduce((sum, part) => sum + (part.text?.length ?? 0), 0)
  return length > LIMITS.maxMessageLength ? 'too_long' : 'ok'
}
