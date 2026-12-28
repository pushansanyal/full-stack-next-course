# Blog Library

Next.js App Router application for the Full Stack Open Next.js exercises. It includes a PostgreSQL database, Drizzle migrations, credentials authentication, blog and user pages, reading lists, and an authenticated API.

## Run locally

Install Node.js 22 or later and PostgreSQL. Copy `.env.example` to `.env.local` and set a database URL and a random NextAuth secret. Use a separate database for tests.

Run `npm ci`, then `npm run db:migrate` and `npm run dev`. Open http://localhost:3000.

For the course browser tests, set `DATABASE_URL`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL` in `.env.local` to a disposable local test database and run `npx playwright install chromium` followed by `npm run test:e2e`. The test reset endpoint clears that database before each test and is disabled in production.

## Deployment

Set DATABASE_URL, NEXTAUTH_SECRET and NEXTAUTH_URL in the deployment environment. Apply migrations to the deployment database before serving traffic. Never commit environment files containing credentials.
