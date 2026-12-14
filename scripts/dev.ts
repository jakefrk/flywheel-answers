// Starts the pretend ad server and the app (which starts the agent) together.
// Ctrl+C stops both.
import { spawn } from 'node:child_process'

const children = [
  spawn('node', ['--watch', 'ad-server/serve.ts'], { stdio: 'inherit' }),
  spawn('npx', ['next', 'dev', '--port', process.env.PORT ?? '3000'], { stdio: 'inherit' }),
]
const stop = () => {
  for (const child of children) child.kill('SIGTERM')
  process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
for (const child of children) child.on('exit', stop)
