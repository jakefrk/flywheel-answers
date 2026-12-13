// Runs the pretend ad server on your computer: npm run ad-server
import { createServer } from 'node:http'
import { handle } from './server.ts'

const port = Number(process.env.AD_SERVER_PORT ?? 4100)

createServer(async (req, res) => {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk)
  const request = new Request(`http://localhost:${port}${req.url}`, {
    method: req.method,
    headers: req.headers as Record<string, string>,
    body: chunks.length ? Buffer.concat(chunks) : undefined,
  })
  const response = await handle(request)
  res.writeHead(response.status, Object.fromEntries(response.headers))
  res.end(await response.text())
}).listen(port, () => console.log(`Pretend ad server ready at http://localhost:${port}`))
