# EduLens

EduLens is a кадровый мониторинг system for educational organizations.

## Packages

- `packages/api` — backend on `Hono`
- `packages/web` — frontend on `Vue 3`
- `packages/shared` — common DTO and enums

## Quick start

```bash
pnpm install
cp packages/api/.env.example packages/api/.env
docker compose up -d postgres
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## Serve frontend from backend

```bash
pnpm serve:app
```

This command builds `packages/api` and `packages/web`, then starts the compiled backend, which serves both the API and the built frontend on `http://localhost:3000`.

## CLI commands

The backend package exposes a CLI based on `yargs`:

```bash
pnpm --filter @edulens/api migrate
pnpm --filter @edulens/api seed
pnpm --filter @edulens/api start
```

You can pass a custom env file:

```bash
pnpm --filter @edulens/api start -- --env .env.local
```

## Docker Compose

```bash
docker compose build api
docker compose up -d postgres
docker compose run --rm api migrate
docker compose run --rm api seed
docker compose up --build api
```

Services:

- app: `http://localhost:3000`
- postgres: `localhost:5432`

The API container builds the frontend, serves it together with the API, and exposes `migrate`, `seed` and `server` as separate CLI commands.

Backend env now uses separate database variables:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_NAME`
- `DB_PASS`
- `DB_POOL_SIZE`
- `API_HOST`
- `API_PORT`
- `SESSION_COOKIE_NAME`
- `SESSION_TTL_HOURS`
- `SESSION_COOKIE_SECURE`

## Demo credentials

- email: `admin@edulens.local`
- password: `admin123`
- email: `committee@edulens.local`
- password: `committee123`
- email: `school1@edulens.local`
- password: `school123`
- email: `kindergarten1@edulens.local`
- password: `kindergarten123`

The demo seed stores a development password marker. Replace it with a proper hash before production use.
