// Who is asking. This always comes from the login, never from the chat, so
// typing "I'm Larkspur Denim" changes nothing.
type Ctx = { session: { auth: { current?: { principalId: string; authenticator?: string } | null } } }

export function buyerFrom(ctx: Ctx): string {
  const caller = ctx.session.auth.current
  if (!caller) throw new Error('Not signed in.')
  const isLocalDev = caller.authenticator === 'local-dev' || caller.principalId === 'local-dev'
  // Local testing only, until the test login arrives in piece 4. eve accepts
  // local-dev callers only on `eve dev` (EVE_DEV=1), never on a deployment.
  if (isLocalDev) {
    if (process.env.EVE_DEV === '1' && process.env.DEMO_BUYER_ID) return process.env.DEMO_BUYER_ID
    throw new Error('Not signed in.')
  }
  // eve's own app identity (schedules, internal calls) isn't a buyer.
  if (caller.principalId.startsWith('eve:')) throw new Error('Not signed in.')
  return caller.principalId
}
