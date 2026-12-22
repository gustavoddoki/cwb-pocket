# CWB Pocket

CWB Pocket is a responsive travel guide and walking itinerary planner for Curitiba, Brazil. Browse a curated catalog of parks, cultural attractions, and food stops, then build a route around your interests and available time.

![CWB Pocket homepage showing the Curitiba Botanical Garden and attraction cards](docs/homepage.png)

## Features

- Explore attractions by category and search by place or neighborhood.
- Build a walking itinerary from a starting point, visit preferences, and a time budget.
- Save itineraries to a local account and revisit them from the dashboard.
- Optionally generate visitor tips through Codex CLI in local development.

The planner ranks nearby catalog stops using straight-line distances and estimated visit times. Street-level walking directions and live opening hours are outside the current scope.

## Tech stack

Next.js App Router, React, TypeScript, Tailwind CSS, Prisma, and PostgreSQL. Redis and Google Maps geocoding are optional.

## Local setup

Install Node.js 24 and the project dependencies. Docker is optional.

```sh
npm ci
```

Start a local PostgreSQL instance with `npx prisma dev --name cwb-pocket` and keep it running. Use the printed PostgreSQL TCP URL as `DATABASE_URL`. You can also run `docker compose up -d db` and use the database URL in `.env.example`. [Local Prisma Postgres](https://www.prisma.io/docs/local-development/postgres)

Copy `.env.example` to `.env` and set a local `JWT_SECRET`. The example database URL matches the Compose service. Apply the schema, seed the catalog, and start the app.

```sh
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Open [CWB Pocket](http://127.0.0.1:3000). Anyone can browse `/guide`. Create a CWB Pocket account to save itineraries and view them in the dashboard.

`GOOGLE_MAPS_API_KEY` enables address lookup. You can also enter an eligible catalog place by name. If an address lookup is unavailable, the planner uses the center of the eligible places and marks the starting point as approximate. Set `REDIS_URL` and start the Redis Compose service to cache successful lookups. The planner estimates walking time from straight-line distance. Confirm live opening hours and walking directions with venue and map sources.

## Optional ChatGPT connection through Codex CLI

Install a current [Codex CLI release](https://learn.chatgpt.com/docs/cli), then sign in as the operating-system user running Next.js.

```sh
codex login
codex login status
```

Confirm that the status says `Logged in using ChatGPT`. Set `CWB_GUIDE_PROVIDER=codex-cli` in `.env`, restart `npm run dev`, and use the app on `http://127.0.0.1:3000`. After creating a route, choose **Gerar dicas com Codex**. If Codex is missing from the server's PATH, set `CWB_CODEX_BIN` to the native executable's absolute path. On Windows, point to `codex.exe`.

The development integration uses the existing local ChatGPT login and its plan limits. The app sends approved stop names, neighborhoods, and visit lengths to Codex. Notes appear in the current result and are generated on demand. The saved itinerary works independently of the provider. [Codex authentication](https://learn.chatgpt.com/docs/auth) · [Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)

## Development

- `npm run typecheck` generates Next.js route types and checks TypeScript.
- `npm run build` builds the production app.
- [MVP.md](MVP.md) describes the current scope, provider boundary, and catalog sources.

The visitor interface is in Brazilian Portuguese. Attraction photography is credited to [Linha Turismo de Curitiba](https://linhaturismo.curitiba.pr.gov.br/atracoes-turisticas).
