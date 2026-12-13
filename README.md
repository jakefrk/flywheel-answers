# Campaign Answers

An agent for a streaming publisher. It tells ad buyers why their campaign isn't spending and how to fix it, without revealing anything about competitors.

> "We were eligible 800,000 times, but I only see 568,000 impressions. Why?"

Every company, campaign and number here is made up.

## What's here so far

`ad-server/` stands in for the publisher's existing ad server. It will run on AWS, separate from the app on Vercel.

- `main-example.ts`: the 800,000 story above, written by hand
- `advertisers.ts` and `generate.ts`: 399 more campaigns across 40 ad categories, from a few hundred opportunities to millions
- `reasons.ts`: why a bid can lose, matched to the industry's OpenRTB codes where one fits
- `records.ts`: all the records together, including confidential ones
- `views.ts`: what a buyer may see, and what the publisher's sales team may see

Category names come from the [IAB Tech Lab Ad Product Taxonomy 2.0](https://github.com/InteractiveAdvertisingBureau/Taxonomies), used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

`rules/` is the start of the app on Vercel: the rules the AI can't overrule.

- `types.ts`: the shape of what the app receives from the ad server
- `rules.ts`: adds up the losses, ranks what to fix first, sends small campaigns to support, and gives each support case an ID that can't repeat

## Run the tests

Needs Node 24 or later. Nothing to install.

```bash
npm test
```
