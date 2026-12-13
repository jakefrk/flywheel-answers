import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { COOKIE, TEST_BUYERS, verifyBuyer } from '../../lib/session.ts'
import { signOut } from '../actions.ts'
import { Chat } from './chat.tsx'

export default async function ChatPage() {
  const buyerId = verifyBuyer((await cookies()).get(COOKIE)?.value)
  const buyer = TEST_BUYERS.find((b) => b.id === buyerId)
  if (!buyer) redirect('/')

  const examples = [
    `Campaign ${buyer.campaignId} isn't spending. Why?`,
    'What should I fix first?',
    'Which advertisers am I competing with?',
  ]
  return (
    <main className="narrow">
      <header className="top">
        <span>
          Harborlight TV · signed in as <strong>{buyer.name}</strong>
        </span>
        <form action={signOut}>
          <button className="link" type="submit">Sign out</button>
        </form>
      </header>
      <Chat examples={examples} />
    </main>
  )
}
