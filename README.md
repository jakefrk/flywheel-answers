# Flywheel Answers

An assistant inside Flywheel, a made-up ad platform that is SSP, ad server and DSP in one. It tells advertisers why their campaigns aren't spending on publishers like Goose+ and Hula, and how to fix it, without revealing anything about competitors.

> "We were eligible 800,000 times, but I only see 568,000 impressions. Why?"

Every company, campaign and number here is made up.

## What's here so far

`ad-server/` stands in for Flywheel's existing ad server. It runs on AWS, separate from the app on Vercel.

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

## The agent (Vercel eve)

`agent/` is the agent. It runs on Vercel eve and reaches models through Vercel AI Gateway.

- `agent/tools/`: the only things the agent can do: list your campaigns, read a campaign's summary, daily numbers or sample bids, and open a support case (after you say yes).
- `agent/lib/ad-server.ts`: calls the ad server and keeps only the fields we expect (the second layer of protection).
- `agent/lib/buyer.ts`: who is asking comes from the login, never from the chat.
- `agent/agent.ts`: code picks the model. A small one for buyers whose campaigns all go to support, a strong one otherwise, and a backup from another company if the main one fails.

## The buyer console and chat (Next.js)

The home page links to the demo, the presentation (`/presentation`), product feedback (`/feedback`) and this repo. `app/(console)/` is a mock Flywheel advertiser console, where an advertiser sees campaigns running on 11 made-up publishers (Campaigns, Reports and Inventory use the pretend data; Settings is a placeholder) with the chat as a panel on the right. Next.js runs the agent beside it with `withEve`, and the browser reaches the agent at `/eve/v1/*` on the same address.

- `lib/session.ts`: the test login. A signed cookie says which buyer you are; editing it to another buyer fails the signature check.
- `agent/channels/eve.ts`: the agent accepts a browser request only with a valid login cookie.
- `app/start/route.ts`: opening the demo with no login signs you in as Alder & Finch; the "Test account" menu switches buyers.
- `app/(console)/shell.tsx`: the chat panel. Suggested questions follow the page you're on, and clicking one only fills the box. The last conversation comes back after a reload, once the server confirms this buyer may open it.
- `app/chat.tsx`: messages, progress lines while the agent looks things up, and the approval card before a support case.

Live at https://flywheel-answers.vercel.app. Code: https://github.com/jakefrk/flywheel-answers. Flywheel runs on AWS (see `infra/README.md`); the deployed app reaches it with `FLYWHEEL_URL` and `FLYWHEEL_ROLE_ARN`, through Vercel OIDC, with no stored AWS key.

Deployed, set `SESSION_SECRET` (signs the login cookie) and, if the app isn't reached at its Vercel deployment address, `APP_ORIGIN` (where the server checks who may open a conversation).

Run everything (ad server, app and agent):

```bash
npm run dev
```

Then open http://localhost:3000. You land as Alder & Finch; switch test accounts from the top bar.
