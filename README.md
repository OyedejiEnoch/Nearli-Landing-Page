This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## The ad page: /join

`app/join/page.tsx` is where ads send people. Campaign tags on the link (`utm_*`, `ttclid`, `fbclid`, `gclid`) travel on to the stores and the web app, for example `https://www.ahiver.com/join?utm_source=tiktok&utm_campaign=video-1`.

| Setting | What it does | Without it |
| --- | --- | --- |
| `WHATSAPP_COMMUNITY_URL` | Invite link of the group for people looking for a business | Buyers get Ahiver's WhatsApp assistant |
| `WHATSAPP_OWNERS_URL` | Replaces the business owners' group link, for example when the group is full | The link in `lib/join/links.ts` is used |
| `NEXT_PUBLIC_POSTHOG_KEY` | Counts visits and taps on /join, with no cookies | Nothing is counted |

## Street names: /name

`/name` gives each visitor a funny street name and character to post on their status. `/name/<code>` is where the link on a card leads: it shows that card and offers one to the visitor.

- `lib/name/engine.ts`: the lists of titles, words, things and places, and how they are put together. A link holds places in these lists, so **add new items to the end and never remove or reorder them**, or cards people already posted will change.
- `lib/name/art.ts`: the characters (body, eyes, mouth, hat, thing in hand), as SVG.
- `lib/name/draw.ts`: draws the card and the 1080 x 1920 picture on the visitor's phone. `lib/name/preview.tsx` draws the link preview on the server.
- Nothing is stored and no name is typed in, so a card can only ever show words from our lists. Visits and taps are counted as `name_*` events, with the same key as /join.
