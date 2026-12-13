import type { NextConfig } from 'next'
import { withEve } from 'eve/next'

// withEve runs the agent beside the app and sends /eve/v1/* to it. The agent is
// its own service, never inside the Next.js server.
// agentRules: false stops Next.js writing an AGENTS.md file into the repo.
const nextConfig: NextConfig = { agentRules: false }

export default withEve(nextConfig)
