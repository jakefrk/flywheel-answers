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
  // Only our buyer login counts. Other identities eve accepts, such as the app's
  // own Vercel OIDC token or eve's internal callers, aren't buyers.
  if (caller.authenticator !== 'buyer-login') throw new Error('Not signed in.')
  return caller.principalId
}
