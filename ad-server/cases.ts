// Where Flywheel keeps support cases. On your computer they live in memory and
// vanish on restart. On AWS they live in an AWS DynamoDB table, so they survive
// restarts and every copy of the AWS Lambda function sees the same cases.
import { AwsClient } from 'aws4fetch'

export type SupportCase = {
  caseId: string
  campaignId: string
  buyerId: string
  topic: string
  // The agent's note: what it checked and what the buyer wants.
  summary: string
  // The numbers, attached by Flywheel itself when the case opens. Support can
  // trust these even if the agent's note got something wrong.
  evidence: { eligible: number; impressions: number; lostByReason: Record<string, number> }
  openedAt: string
  status: 'open' | 'closed'
}

export interface CaseStore {
  // Saves the case only if no case with this ID exists yet, as one step. Two
  // requests at the same moment can't both win, so a case is never opened twice.
  createOnce(supportCase: SupportCase): Promise<{ created: boolean; supportCase: SupportCase }>
  list(): Promise<SupportCase[]>
}

export function memoryStore(): CaseStore {
  const cases = new Map<string, SupportCase>()
  return {
    async createOnce(supportCase) {
      const existing = cases.get(supportCase.caseId)
      if (existing) return { created: false, supportCase: existing }
      cases.set(supportCase.caseId, supportCase)
      return { created: true, supportCase }
    },
    async list() {
      return [...cases.values()]
    },
  }
}

// AWS DynamoDB, through its plain web API. Inside AWS Lambda, AWS supplies
// short-lived keys in the environment; aws4fetch signs each request with them.
// No AWS SDK, and no stored password.
export function dynamoStore(table: string, region: string): CaseStore {
  const aws = new AwsClient({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    sessionToken: process.env.AWS_SESSION_TOKEN,
    region,
    service: 'dynamodb',
  })
  const dynamo = async (action: string, body: object) => {
    const response = await aws.fetch(`https://dynamodb.${region}.amazonaws.com/`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-amz-json-1.0', 'x-amz-target': `DynamoDB_20120810.${action}` },
      body: JSON.stringify(body),
    })
    return { ok: response.ok, body: (await response.json()) as any }
  }
  // Each case is stored as its ID plus the whole case as JSON. Simple, and enough
  // for a few thousand cases. The support screen may need search fields later.
  const toItem = (c: SupportCase) => ({ caseId: { S: c.caseId }, data: { S: JSON.stringify(c) } })
  const fromItem = (item: any) => JSON.parse(item.data.S) as SupportCase

  return {
    async createOnce(supportCase) {
      const put = await dynamo('PutItem', {
        TableName: table,
        Item: toItem(supportCase),
        // The "only if it doesn't exist" check runs inside AWS DynamoDB itself.
        ConditionExpression: 'attribute_not_exists(caseId)',
      })
      if (put.ok) return { created: true, supportCase }
      if (!String(put.body.__type).endsWith('ConditionalCheckFailedException'))
        throw new Error(`AWS DynamoDB refused the case: ${put.body.__type}`)
      const got = await dynamo('GetItem', { TableName: table, Key: { caseId: { S: supportCase.caseId } }, ConsistentRead: true })
      return { created: false, supportCase: fromItem(got.body.Item) }
    },
    async list() {
      const scan = await dynamo('Scan', { TableName: table })
      if (!scan.ok) throw new Error(`AWS DynamoDB refused the list: ${scan.body.__type}`)
      return (scan.body.Items ?? []).map(fromItem)
    },
  }
}
