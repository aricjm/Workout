# FORMA

A dark, mobile-first personal strength and conditioning app for your home gym. Built with Next.js, React, Prisma, and PostgreSQL. Designed for use in Safari on iPhone/iPad and installable as a Home Screen web app.

## Get started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Workout logs, equipment edits, and weigh-ins save to this browser on this device while PostgreSQL is not configured.

## PostgreSQL / Vercel

1. Create a PostgreSQL database (for example, a Vercel Postgres or Neon database).
2. Copy `.env.example` to `.env` in the project root and replace the placeholder with your database connection string. **Prisma CLI expects `DATABASE_URL` in `.env` (or in the current PowerShell environment); `.env.local` alone is not read by this Prisma setup.**
3. Apply the Prisma schema:

   ```bash
   npm run db:push
   ```

4. Run `npm run dev`, or import this project into Vercel and add the same `DATABASE_URL` environment variable for **Production, Preview, and Development**. Redeploy after adding the variable.
5. On iPhone/iPad, open the deployed site in Safari and use **Share → Add to Home Screen**.

Exercise video demos use YouTube Data API v3 to find embeddable videos for library movements without a curated video. Set a private `YOUTUBE_API_KEY` environment variable locally and in the deployment environment to enable lookup. Keep the key server-side (do not prefix it with `NEXT_PUBLIC_`) and restrict the key to the YouTube Data API. Featured exercises with curated video IDs do not require this key. Without it, the app links to a YouTube search for the selected exercise.

The database APIs save workouts (including exercise set/repetition/weight/rest data and optional run distance/pace) and daily weight measurements. The UI merges database history with local logs when the API is available. Equipment inventory and individual preferences currently stay in the browser's local storage; adding account-based cloud sync requires an authentication provider.

## Commands

- `npm run dev` — development server
- `npm run build` — optimized production build
- `npm start` — serve the production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript validation
- `npm run db:generate` — generate the Prisma client
- `npm run db:push` — apply the schema to `DATABASE_URL`

## App features

- Strength logging with adjustable sets, reps, loads, per-exercise rest, and a session timer
- Treadmill run logging with optional distance and pace
- Time-based workout suggestions built around the supplied rack, shared weights, adjustable dumbbells, bench, bands, treadmill, dip/ab station, BOSU, and roller
- Exercise search, muscle filters, movement cues, and illustrated previews
- Device-persisted equipment additions and personal weigh-ins with a chart of actual recorded measurements
- Dark, touch-friendly navigation and layouts for iPhone and iPad

Exercise suggestions are starting points, not medical guidance. Use comfortable loads and seek a healthcare professional's advice for blood-pressure, medical, or exercise-safety questions.