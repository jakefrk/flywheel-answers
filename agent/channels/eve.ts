import { eveChannel } from 'eve/channels/eve'
import { type AuthFn, localDev, vercelOidc } from 'eve/channels/auth'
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
})
