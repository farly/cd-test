# Customer Import API

Small full-stack take-home implementation using `TypeScript`, `Express`, `TypeORM`, and `SQLite`, organized with a feature-based, DDD-leaning folder structure and separate API/UI servers.

## Stack Choice

I chose `SQLite` instead of `Postgres + Docker` for the default solution because the original brief emphasizes smooth setup and simple local startup. For this dataset and scope, a file-based database keeps the project easy to run while still satisfying the requirement to import the CSV into a real database.

I also chose a one-off import script instead of a dedicated worker or Redis-backed queue. The CSV import is a short batch job, so a persistent worker process would add complexity without improving the developer experience for this exercise.

## Features

- Imports `data/customers.csv` into a SQLite database through TypeORM
- Creates the required schema through explicit TypeORM migrations
- Serves a paginated JSON API from Express
- Validates environment configuration, CSV rows, and query input
- Uses SQLite FTS5 trigram search for fast substring matching on longer searches
- Returns consistent JSON errors from the API
- Provides a Tailwind CSS v4 frontend from a separate UI server
- Includes tests for CSV import and API pagination behavior
- Groups backend code by feature with separate domain, application/use-cases, infrastructure, and interface layers

## Requirements

- Node.js 20+ recommended
- npm

## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

3. Optionally pre-create the database schema:

   ```bash
   npm run db:setup
   ```

4. Import the CSV data:

   ```bash
   npm run import:customers
   ```

5. Start the development servers:

   ```bash
   npm run dev
   ```

6. Open the UI at [http://localhost:2000](http://localhost:2000)

The API runs on [http://localhost:2020](http://localhost:2020) by default.

`db:setup` is optional because both the API startup path and the import script now apply pending migrations automatically.

## Production-Style Run

Build and run both compiled servers:

```bash
npm run build
npm start
```

## Available Scripts

- `npm run dev` builds the Tailwind stylesheet, then starts both API and UI servers in watch mode
- `npm run dev:api` starts the API server in watch mode
- `npm run dev:ui` starts the UI server in watch mode
- `npm run clean` removes compiled output from `dist/`
- `npm run build` cleans `dist/`, builds the Tailwind stylesheet, and compiles TypeScript into `dist/`
- `npm start` runs both compiled servers
- `npm run start:api` runs only the compiled API server
- `npm run start:ui` runs only the compiled UI server
- `npm run db:setup` initializes the SQLite database and runs pending migrations
- `npm run migration:generate` generates a migration from the current entity model
- `npm run migration:run` runs pending TypeORM migrations
- `npm run import:customers` imports `data/customers.csv` into the database
- `npm run styles:build` compiles the Tailwind v4 stylesheet into `public/styles.css`
- `npm run styles:watch` watches Tailwind source files and rebuilds the stylesheet
- `npm test` runs the test suite with Vitest

## Environment Variables

Copy `.env.example` to `.env` before running the app:

```bash
cp .env.example .env
```

All environment variables are optional after that.

- `PORT`: API server port, defaults to `2020`
- `UI_PORT`: UI server port, defaults to `2000`
- `API_BASE_URL`: base URL the UI uses for API requests, defaults to `http://localhost:2020`
- `DATABASE_PATH`: custom SQLite database path, defaults to `storage/customers.sqlite`
- `CSV_PATH`: custom CSV import path, defaults to `data/customers.csv`

## API

### `GET /api/health`

Simple health check endpoint.

### `GET /api/customers`

Query params:

- `page`: positive integer, defaults to `1`
- `limit`: positive integer up to `100`, defaults to `25`
- `search`: optional text filter applied to first name, last name, email, company, city, and title

Example:

```bash
curl "http://localhost:2020/api/customers?page=1&limit=25&search=laura"
```

Response shape:

```json
{
  "data": [
    {
      "id": 1,
      "firstName": "Laura",
      "lastName": "Richards",
      "email": "lrichards0@reverbnation.com",
      "gender": "Female",
      "ipAddress": "81.192.7.99",
      "company": "Meezzy",
      "city": "Kallithéa",
      "title": "Biostatistician III",
      "website": "https://intel.com/..."
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 25,
    "totalItems": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  },
  "filters": {
    "search": "laura"
  }
}
```

Invalid pagination input returns `400` with a JSON error payload.

## Project Structure

```text
data/
  customers.csv
public/
  index.html
  app.js
  styles.css
src/
  frontend/
  modules/
    customers/
      application/
        use-cases/
      domain/
      infrastructure/
      interfaces/
  shared/
    infrastructure/
  scripts/
  server.ts
  ui-app.ts
  ui-server.ts
  app.ts
test/
```

## Notes

- The schema is managed with TypeORM migrations instead of `synchronize`.
- API startup, `db:setup`, and `import:customers` all ensure pending migrations are applied before they continue.
- Import uses upsert behavior keyed by `id`, so rerunning the import is safe.
- Search uses an FTS5 trigram index for substring matching when the query terms are at least three characters long, and falls back to `LIKE` for shorter tokens.
- Runtime configuration is validated at process startup so invalid ports, URLs, or paths fail fast.
- The API and UI run as separate Express servers so the frontend can be hosted independently from the backend.
- The `customers` feature is split so business contracts live in `domain`, use cases live in `application/use-cases`, TypeORM and CSV details live in `infrastructure`, and Express routes live in `interfaces`.

## Testing

Run:

```bash
npm test
```

Covered behaviors:

- CSV import writes all rows into SQLite
- Invalid CSV rows fail with line-aware validation errors
- Fresh API startup auto-applies the schema
- API pagination metadata is correct
- Search filtering works
- Invalid pagination input is rejected with a consistent JSON error shape

## Original Brief

The original assignment requested:

1. A script to import `data/customers.csv` into a database
2. A basic API with pagination and input handling
3. A basic web app that asynchronously loads JSON data into a list view
