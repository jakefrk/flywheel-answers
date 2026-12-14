// Flywheel's entry point on AWS Lambda. AWS API Gateway has already checked the
// caller's AWS signature before this runs, so it goes straight to route().
import { route } from './server.ts'

type GatewayEvent = {
  requestContext: { http: { method: string } }
  rawPath: string
  rawQueryString?: string
  headers: Record<string, string>
  body?: string
  isBase64Encoded?: boolean
}

export async function handler(event: GatewayEvent) {
  const query = event.rawQueryString ? `?${event.rawQueryString}` : ''
  const body = event.body ? (event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString() : event.body) : undefined
  const request = new Request(`https://flywheel${event.rawPath}${query}`, {
    method: event.requestContext.http.method,
    headers: event.headers,
    body,
  })
  const response = await route(request)
  return {
    statusCode: response.status,
    headers: Object.fromEntries(response.headers),
    body: await response.text(),
  }
}
