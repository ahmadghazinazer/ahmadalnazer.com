# ahmadalnazer.com

Source for my portfolio site, [ahmadalnazer.com](https://ahmadalnazer.com). It covers my work as a Senior Machine Learning Engineer, my projects, and TEDxAmman.

Built with React 18, Vite, Tailwind CSS and Framer Motion, and hosted on Netlify.

## Features

- **Ask about Ahmad**: a small bilingual (English/Arabic) assistant grounded only in the site's own content. A Netlify Function builds the context from `src/data/knowledgeBase.js`, calls Gemini, and keeps only links that point to sections of the site or my public profiles. Requests are validated, size-limited and rate-limited, and the API key never reaches the browser.
- **Meeting booking**: visitors pick a 30-minute slot in their own time zone. The function checks Google Calendar free/busy, rejects conflicts, and creates the event with a Meet link. Setup is in [docs/calendar.md](docs/calendar.md).
- **Contact form** on Netlify Forms, with a honeypot, request timeouts and draft preservation on failure.
- **Project galleries** with generated WebP previews and thumbnails, keyboard navigation and full-size originals.
- Light/dark theme applied before first paint, accessible navigation, and structured data for search.

## Project layout

| Path | Contents |
| --- | --- |
| `src/components/` | Page sections and UI |
| `src/data/knowledgeBase.js` | All site content: profile, skills, experience, projects |
| `src/lib/` | Shared logic (assistant helpers, contact, calendar) and tests |
| `netlify/functions/` | `ask.mjs` (assistant), `calendar.mjs` (booking) |
| `shared/schedule.js` | Booking hours, shared by the client and the function |
| `scripts/` | Image optimization and the one-time Google Calendar connection |
| `public/` | Images, CV, sitemap and other static files |

## Running locally

Node.js 22 or newer.

```sh
npm ci
npm run dev      # http://127.0.0.1:5173
npm test
npm run build    # also regenerates image previews
```

The assistant and booking need the Netlify runtime and environment variables. Without them the rest of the site works normally.

## Configuration

Set these in Netlify as environment variables (never in the repo or in `VITE_` variables):

| Variable | Used by |
| --- | --- |
| `GEMINI_API_KEY` | `ask.mjs` |
| `GEMINI_MODEL` | `ask.mjs` (optional) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | `calendar.mjs` |

## License

The code is shared for reference. The content, my photos, project screenshots, logos and CV are © Ahmad Al-Nazer, all rights reserved. Third-party marks belong to their owners.
