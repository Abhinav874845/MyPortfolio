# Abhinav Kumar — Portfolio

A responsive React + Vite portfolio with animated sections, configurable projects and skills, certificate previews, live LeetCode statistics, and a Vercel contact endpoint.

## Development

```sh
npm install
npm run dev
npm run lint
npm run build
```

The contact form's `/api/contact` endpoint is a Vercel serverless function. To exercise it locally, use `vercel dev` with the environment variables below.

## Certificates

Put verified JPG, PNG, or PDF files in `src/assets/certificates/` and add an import and record in `src/data/certificates.js`. Set its `image` (JPG/PNG) or `file` (PDF), `title`, `category`, and any known `issuer` and `date`; leave unknown issuer/date values as empty strings. Supported categories are `Hackathons`, `Technical Certifications`, `Programming`, `Courses`, and `Achievements`. See `src/assets/certificates/README.md`.

## Coding profiles and skills

- `src/data/leetcode.js` configures the public username, stats endpoint, 30-minute browser cache, and optional manual fallback. Use the dashboard's Refresh button to fetch fresh live values; to maintain a fallback, replace `leetcodeFallbackStats = null` with verified `total`, `easy`, `medium`, `hard`, and optional `acceptanceRate` values. The fallback is used only when live data is unavailable. Live totals come from the public Alfa LeetCode API; contest rating and activity history are omitted because this endpoint does not provide them.
- `src/data/hackerrank.js` holds verified badges, certificates, star ratings, and achievements. Add only details visible on your profile; leave collections empty when there is no verified data.
- `src/data/skills.js` holds the skill list, self-reported level labels, and configurable indicator values.
- `src/data/portfolio.js` holds project details. Add a project image path, repository URL, or live demo URL when one exists.
- `src/data/certificates.js` imports and configures the certificate images shown in the Certificates section.
- `src/data/profile.js` holds public profile links, education, and contact details. Optional social links are not rendered until configured.

## Contact delivery

Set these variables in the Vercel project settings (or a local `.env.local` file when using `vercel dev`):

- `RESEND_API_KEY` — secret Resend API key; never put it in client-side code.
- `CONTACT_EMAIL` — inbox that should receive portfolio messages.
- `CONTACT_FROM_EMAIL` — optional sender address, e.g. `Portfolio contact <contact@example.com>`; verify its domain with Resend.

The endpoint validates field lengths and email format, returns explicit delivery errors, and uses the sender's address as `reply_to`.

## Vercel deployment

Import the repository into Vercel and keep the default Vite build settings (`npm run build`, output directory `dist`). Add the contact environment variables above to the Vercel project and redeploy. No client-side secrets or extra Vercel routing configuration are required.
