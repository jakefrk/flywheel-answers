import { ChatScreen } from '../screen.tsx'

// A saved conversation. Vercel eve only serves it to the buyer who started it;
// anyone else gets the same answer as for a conversation that doesn't exist.
export default async function SavedChatPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params
  return <ChatScreen sessionId={sessionId} />
}
