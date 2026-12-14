# Flywheel on AWS

`flywheel.yaml` is an AWS CloudFormation template: one file that describes every AWS piece Flywheel needs. AWS reads it and creates them together, and deleting the stack removes them together.

| Piece | What it does |
|---|---|
| AWS API Gateway (HTTP API) | Flywheel's web address. Refuses any request not signed with allowed AWS credentials (`AWS_IAM`), and caps traffic at 20 requests a second. |
| AWS Lambda `flywheel-ad-server` | Runs `ad-server/lambda.ts`, the same code as the local ad server. |
| AWS DynamoDB `flywheel-support-cases` | Stores support cases. Billed per request. |
| AWS IAM OIDC provider | Tells AWS to trust identity tokens Vercel issues for this team. |
| AWS IAM role `flywheel-answers-vercel` | What the Vercel project becomes on AWS. Only a token for project `flywheel-answers` can take it on, and it can only call Flywheel's API. |
| AWS IAM role `flywheel-ad-server` | What the AWS Lambda function may do: write logs, and use its one table. |

## Create it (once, as an AWS admin)

In AWS CloudShell, region us-east-2 (Ohio), upload `flywheel.yaml` and run:

```bash
aws cloudformation deploy --template-file flywheel.yaml --stack-name flywheel --capabilities CAPABILITY_NAMED_IAM
```

```bash
aws cloudformation describe-stacks --stack-name flywheel --query "Stacks[0].Outputs" --output table
```

The second command prints `FlywheelUrl` and `VercelRoleArn`. They become the Vercel project's `FLYWHEEL_URL` and `FLYWHEEL_ROLE_ARN` settings. Neither is a secret.

## Upload the code

```bash
npm run flywheel:deploy
```

## Remove everything

```bash
aws cloudformation delete-stack --stack-name flywheel
```
