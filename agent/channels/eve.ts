import { defaultEveAuth, eveChannel } from 'eve/channels/eve'
import { type AuthFn, HttpError, localDev, TooManyRequestsError, vercelOidc } from 'eve/channels/auth'
import { checkMessage, LIMITS, overLimit, visitorOf } from '../../lib/limits.ts'
import { COOKIE, readCookie, verifyBuyer } from '../../lib/session.ts'

// The browser calls the agent on the app's own address, so it sends the login
// cookie. We accept the request only if the cookie's signature checks out, and
// the buyer ID inside it becomes the session's identity.
const buyerLogin: AuthFn<Request> = async (request) => {
  const buyerId = verifyBuyer(readCookie(request.headers.get('cookie'), COOKIE))
  if (!buyerId) return null
  return { authenticator: 'buyer-login', principalId: buyerId, principalType: 'user', attributes: {} }
}

export default eveChannel({
  // Tried in order. No placeholder or none(): anyone without a valid login gets 401.
  auth: [buyerLogin, vercelOidc(), localDev()],

  // Runs once per message, before the model is called. Refusing here costs nothing.
  // (Answers to approvals, like "Open the case", don't pass through here.)
  onMessage(ctx, message) {
    const check = checkMessage(message)
    if (check === 'too_long')
      throw new HttpError(413, { code: 'message_too_long', message: `Please keep questions under ${LIMITS.maxMessageLength} characters.` })
    if (check === 'not_text') throw new HttpError(415, { code: 'text_only', message: 'Only text questions are accepted.' })
    if (overLimit(`visitor:${visitorOf(ctx.eve.request)}`, LIMITS.perVisitorPerHour) || overLimit('all', LIMITS.allVisitorsPerHour))
      throw new TooManyRequestsError({ retryAfter: 600 })
    return { auth: defaultEveAuth(ctx) }
  },
})
