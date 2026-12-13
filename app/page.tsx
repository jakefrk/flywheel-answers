import { signIn } from './actions.ts'
import { TEST_BUYERS } from '../lib/session.ts'

export default function SignInPage() {
  return (
    <main className="narrow">
      <h1>Harborlight TV</h1>
      <p className="muted">Ask why your campaign isn't spending, and what to change.</p>
      <h2>Sign in as a test buyer</h2>
      <p className="muted">A real publisher would use its own sign-in. These advertisers are made up.</p>
      <ul className="buyers">
        {TEST_BUYERS.map((buyer) => (
          <li key={buyer.id}>
            <form action={signIn}>
              <input type="hidden" name="buyerId" value={buyer.id} />
              <button type="submit">
                <strong>{buyer.name}</strong>
                <span>{buyer.shows}</span>
              </button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  )
}
