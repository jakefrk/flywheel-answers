# Campaign Answers

An agent for a streaming publisher. It tells ad buyers why their campaign isn't spending and how to fix it, without revealing anything about competitors.

> "We were eligible 800,000 times, but I only see 568,000 impressions. Why?"

Every company, campaign and number here is made up.

## What's here so far

`ad-server/` stands in for the publisher's existing ad server. It will run on AWS, separate from the app on Vercel.

- `records.ts`: the records themselves, including confidential ones
- `views.ts`: what a buyer may see, and what the publisher's sales team may see

## Run the tests

Needs Node 24 or later. Nothing to install.

```bash
npm test
```
