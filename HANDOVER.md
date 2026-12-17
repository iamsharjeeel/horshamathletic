# Handover — HAC A2P Site

## What changed (2026-12-05)

- Free-trial contact form now POSTs JSON to HighLevel via `NEXT_PUBLIC_HL_WEBHOOK_URL` (placeholder `HL_WEBHOOK_URL_PLACEHOLDER`).
- Form fields: first/last name, email, phone, program interest, message; captures UTM + `fbclid`; `source: "HAC Meta Trial Ad"`.
- Validation, loading, success (`You're in! Our team will reach out shortly to schedule your first visit.`), and error states.
- Trial offer + fine print block above the form on `/contact`.
- On successful submit, fires Meta Pixel `Lead` if `window.fbq` exists (no pixel is installed in this repo today).
- Added `.env.example` documenting the webhook env var.

## Why

Paid Meta video ads need leads to land in HighLevel with attribution, clear trial copy, and a reliable success/error UX.

## Files touched

- `src/components/ContactForm.tsx`
- `src/app/contact/page.tsx`
- `.env.example`, `.gitignore`
- `README.md`, `HANDOVER.md`, `CHANGELOG.md`

## Pending

- Paste the live HighLevel inbound webhook into Vercel env `NEXT_PUBLIC_HL_WEBHOOK_URL` and redeploy.
- Optional: install Meta Pixel (none present; no pixel ID in repo or live HTML) so Lead events actually send.
- Point `go.horshamathletic.com` DNS to the Vercel deployment if not already.
- Resolve `[VERIFY]` markers (class schedule, trainer roster/pricing, Parisi enrollment details, current NAC visit allowances / Camp NAC enrollment).
- Optional: swap stock hero image for an owned HAC facility photo.
