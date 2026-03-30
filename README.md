# Affiliate Links Hub

Affiliate links hub built with Next.js App Router + TypeScript.

## Features

- Load affiliate items from published Google Sheet CSV
- Support TikTok Shop and Shopee platform items
- Search + platform filter
- Non-blocking click tracking
	- GA4 (`window.gtag`) when available
	- Internal API endpoint: `/api/track-click`

## Environment Variables

Create `.env.local`:

```bash
GOOGLE_SHEET_CSV_URL="https://docs.google.com/spreadsheets/d/e/xxxxx/pub?output=csv"
```

Optional public fallback (only if needed in browser code):

```bash
NEXT_PUBLIC_GOOGLE_SHEET_CSV_URL="https://docs.google.com/spreadsheets/d/e/xxxxx/pub?output=csv"
```

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Notes

- Tracking failures never block outbound navigation.
- Invalid/malformed CSV rows are ignored safely.
