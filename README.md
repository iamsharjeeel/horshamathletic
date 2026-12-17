# Horsham Athletic Club — A2P Verification Site

Marketing site for **Horsham Athletic Club (HAC)** used for A2P 10DLC / toll-free SMS campaign verification. Deployed at `go.horshamathletic.com` / `main.horshamathletic.com`.

Legal entity: **Newtown Racquetball INC DBA Horsham Athletic Club**

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Static-friendly; zero-config Vercel deploy
- No CMS, database, or auth

## Routes

| Path | Page |
|------|------|
| `/` | Home |
| `/programs` | Programs / services |
| `/contact` | Contact + free-trial form + SMS consent |
| `/privacy` | Privacy Policy |
| `/terms` | Terms of Service |
| `/sms-terms` | SMS Terms & Conditions |

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm start
```

```bash
npm run lint
```

## Contact form / HighLevel webhook

The free-trial form on `/contact` POSTs JSON to the HighLevel inbound webhook URL from:

`NEXT_PUBLIC_HL_WEBHOOK_URL`

Default / placeholder value: `HL_WEBHOOK_URL_PLACEHOLDER`

**Where to paste the live webhook URL**

1. Local: copy `.env.example` → `.env.local` and replace the placeholder.
2. Production / preview: Vercel → Project `horshamathletic` → Settings → Environment Variables → set `NEXT_PUBLIC_HL_WEBHOOK_URL` to the HighLevel inbound webhook URL, then redeploy.

Payload fields: `firstName`, `lastName`, `email`, `phone`, `programInterest`, `message`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `fbclid`, `source` (`HAC Meta Trial Ad`), plus SMS consent flags.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Framework preset: **Next.js** (auto-detected). No special build settings required.
4. Set the production domain to `go.horshamathletic.com` / `main.horshamathletic.com`.
5. Set `NEXT_PUBLIC_HL_WEBHOOK_URL` and redeploy.

## Business info

- **Address:** 400 Horsham Road, Horsham, PA 19044
- **Phone:** 215-675-4535
- **Email:** info@horshamathletic.com
- **Hours:** Mon–Thu 5:00 AM–10:00 PM · Fri 5:00 AM–8:00 PM · Sat–Sun 6:00 AM–8:00 PM
