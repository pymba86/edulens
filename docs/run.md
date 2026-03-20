# EduLens Run Guide

## 1. Подготовка

Установить зависимости и создать файл окружения:

```bash
pnpm install
cp packages/api/.env.example packages/api/.env
```

## 2. Разработка

Рекомендуемый режим разработки:

- `PostgreSQL` работает в Docker
- `backend` и `frontend` запускаются локально

### 2.1. Поднять PostgreSQL

```bash
docker compose up -d postgres
```

### 2.2. Применить миграции

```bash
pnpm db:migrate
```

### 2.3. Заполнить demo-данные

```bash
pnpm db:seed
```

### 2.4. Запустить dev-режим

```bash
pnpm dev
```

После запуска:

- frontend: `http://localhost:5173`
- backend: `http://localhost:3000`

В этом режиме:

- frontend работает через `Vite`
- backend работает отдельно
- доступен hot reload

## 3. Локальный запуск как production

Этот сценарий нужен, если нужно проверить работу приложения в режиме, где backend сам отдает frontend.

### 3.1. Поднять PostgreSQL

```bash
docker compose up -d postgres
```

### 3.2. Собрать проект

```bash
pnpm build
```

### 3.3. Выполнить production-миграции

```bash
pnpm db:migrate:prod
```

### 3.4. Заполнить demo-данные при необходимости

```bash
pnpm db:seed:prod
```

### 3.5. Запустить приложение

```bash
pnpm serve:app
```

После запуска приложение доступно по одному адресу:

- app: `http://localhost:3000`

## 4. Production

Для production рекомендуется:

- отдельный PostgreSQL
- собранный backend
- frontend отдается backend
- сверху стоит reverse proxy, например `nginx` или `caddy`

### 4.1. Установить зависимости

```bash
pnpm install --frozen-lockfile
cp packages/api/.env.example packages/api/.env
```

### 4.2. Собрать проект

```bash
pnpm build
```

### 4.3. Выполнить production-миграции

```bash
pnpm db:migrate:prod
```

### 4.4. Запустить backend

```bash
DB_HOST=localhost DB_PORT=5432 DB_USER=postgres DB_NAME=edulens DB_PASS=postgres DB_POOL_SIZE=20 API_HOST=0.0.0.0 API_PORT=3000 SESSION_COOKIE_NAME=edulens_session SESSION_TTL_HOURS=12 SESSION_COOKIE_SECURE=false pnpm --filter @edulens/api start -- --env .env
```

Для production нужно заменить:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_NAME`
- `DB_PASS`
- `SESSION_COOKIE_NAME`
- `SESSION_TTL_HOURS`
- `SESSION_COOKIE_SECURE`
- при необходимости `DB_POOL_SIZE`

### 4.5. Seed для production

Команду

```bash
pnpm db:seed:prod
```

обычно не запускают на реальном production.

Она нужна только:

- для demo
- для staging
- для локальной проверки

## 5. Полезные команды

### Установить зависимости

```bash
pnpm install
```

### Полная сборка

```bash
pnpm build
```

### Запуск frontend и backend в dev

```bash
pnpm dev
```

### Запуск только backend в dev

```bash
pnpm dev:api
```

### Запуск только frontend в dev

```bash
pnpm dev:web
```

### Локальный prod-like запуск

```bash
pnpm serve:app
```

### CLI-команды backend

```bash
pnpm --filter @edulens/api migrate
pnpm --filter @edulens/api seed
pnpm --filter @edulens/api start
```

### CLI-команды backend с production-сборкой

```bash
pnpm --filter @edulens/api migrate:prod
pnpm --filter @edulens/api seed:prod
pnpm --filter @edulens/api start
```

### Поднять только PostgreSQL

```bash
docker compose up -d postgres
```

### Остановить PostgreSQL

```bash
docker compose stop postgres
```

## 6. Demo-доступ

Если был выполнен `seed`, доступны demo-данные:

- email: `admin@edulens.local`
- password: `admin123`

## 7. Примечание

Для разработки основной сценарий:

```bash
cp packages/api/.env.example packages/api/.env
docker compose up -d postgres
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Для локальной проверки production-режима:

```bash
cp packages/api/.env.example packages/api/.env
docker compose up -d postgres
pnpm build
pnpm db:migrate:prod
pnpm db:seed:prod
pnpm serve:app
```

## 8. Docker Compose

`docker compose` не выполняет миграции и seed автоматически. Нормальный сценарий такой:

```bash
docker compose build api
docker compose up -d postgres
docker compose run --rm api migrate
docker compose run --rm api seed
docker compose up --build api
```

Если seed не нужен, шаг с `seed` пропускается.

## 9. Demo-пользователи

- `admin@edulens.local` / `admin123`
- `committee@edulens.local` / `committee123`
- `school1@edulens.local` / `school123`
- `kindergarten1@edulens.local` / `kindergarten123`
