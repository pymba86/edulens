# EduLens Run Guide

Этот документ описывает актуальные сценарии запуска проекта: локальную разработку, локальную проверку production-like режима и запуск через `docker compose`.

## 1. Что понадобится

- `Node.js` с `pnpm` workspace-поддержкой;
- `pnpm` `10.x` или `corepack`;
- `Docker` и `docker compose` для локального `PostgreSQL`.

## 2. Подготовка окружения

Установить зависимости и создать backend-env:

```bash
pnpm install
cp packages/api/.env.example packages/api/.env
```

Файл `packages/api/.env.example` уже содержит дефолтные значения для локального запуска:

- `DB_HOST=localhost`
- `DB_PORT=5432`
- `DB_USER=postgres`
- `DB_NAME=edulens`
- `DB_PASS=postgres`
- `API_HOST=0.0.0.0`
- `API_PORT=3000`
- `WEB_PORT=5173`
- `VITE_API_URL=/api`
- `VITE_API_PROXY_TARGET=http://localhost:3000`

## 3. Рекомендуемый сценарий разработки

В этом режиме `PostgreSQL` работает в Docker, а backend и frontend запускаются локально.

### 3.1. Поднять базу данных

```bash
docker compose up -d postgres
```

### 3.2. Применить миграции

```bash
pnpm db:migrate
```

### 3.3. Загрузить demo-данные

```bash
pnpm db:seed
```

### 3.4. Запустить приложение

```bash
pnpm dev
```

После запуска:

- frontend: `http://localhost:5173`
- backend: `http://localhost:3000`
- API healthcheck: `http://localhost:3000/api/health`

Особенности режима:

- frontend работает через `Vite`;
- запросы к API проксируются на `VITE_API_PROXY_TARGET`;
- backend слушает `API_HOST` и `API_PORT`;
- hot reload работает отдельно для `packages/api` и `packages/web`.

## 4. Локальный production-like запуск

Этот сценарий нужен, если нужно проверить работу приложения в режиме, где backend сам отдает собранный frontend.

### 4.1. Поднять базу данных

```bash
docker compose up -d postgres
```

### 4.2. Собрать проект

```bash
pnpm build
```

### 4.3. Выполнить миграции для собранного backend

```bash
pnpm db:migrate:prod
```

### 4.4. Загрузить demo-данные при необходимости

```bash
pnpm db:seed:prod
```

### 4.5. Запустить приложение

Быстрый способ:

```bash
pnpm serve:app
```

Если проект уже собран и не нужно пересобирать его повторно:

```bash
pnpm --filter @edulens/api start
```

После запуска приложение доступно по адресу:

- app: `http://localhost:3000`

В этом режиме backend обслуживает:

- API на `/api/*`;
- статические assets frontend;
- `index.html` для SPA-маршрутов.

## 5. Запуск через Docker Compose

В репозитории описаны два сервиса:

- `postgres` — база данных `PostgreSQL 16`;
- `api` — backend-контейнер, который также отдает собранный frontend.

Типовой сценарий:

```bash
docker compose build api
docker compose up -d postgres
docker compose run --rm api migrate
docker compose run --rm api seed
docker compose up --build api
```

После запуска:

- app: `http://localhost:3000`
- postgres: `localhost:5432`

Переменные окружения для контейнера `api` уже заданы в `docker-compose.yml`.

## 6. Production

Для production-среды рекомендуется:

- внешний `PostgreSQL`;
- заранее собранный backend и frontend;
- backend за reverse proxy;
- отдельные production-значения для cookie и базы данных;
- отказ от demo-seed и development-паролей.

Базовая последовательность:

```bash
pnpm install --frozen-lockfile
cp packages/api/.env.example packages/api/.env
pnpm build
pnpm db:migrate:prod
pnpm --filter @edulens/api start
```

Для production обязательно пересмотреть:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_NAME`
- `DB_PASS`
- `DB_POOL_SIZE`
- `SESSION_COOKIE_NAME`
- `SESSION_TTL_HOURS`
- `SESSION_COOKIE_SECURE`
- при необходимости `API_HOST` и `API_PORT`

## 7. Полезные команды

- `pnpm install` — установка зависимостей
- `pnpm build` — сборка всех пакетов
- `pnpm dev` — backend и frontend в dev-режиме
- `pnpm dev:api` — только backend в dev-режиме
- `pnpm dev:web` — только frontend в dev-режиме
- `pnpm serve:app` — полная сборка и запуск единого HTTP-приложения
- `pnpm test` — backend-тесты
- `pnpm typecheck` — typecheck всех пакетов
- `pnpm db:migrate` — миграции через `tsx`
- `pnpm db:migrate:prod` — миграции через собранный `lib/index.js`
- `pnpm db:seed` — demo seed через `tsx`
- `pnpm db:seed:prod` — demo seed через собранный backend
- `pnpm docker:up` — `docker compose up --build`
- `pnpm docker:down` — `docker compose down`
- `pnpm docker:logs` — логи `api` и `postgres`

## 8. CLI backend

Backend предоставляет команды через `yargs`:

```bash
pnpm --filter @edulens/api migrate
pnpm --filter @edulens/api seed
pnpm --filter @edulens/api start
```

Можно указать альтернативный `.env`:

```bash
pnpm --filter @edulens/api start -- --env .env.local
```

Аналогично работает и для `migrate`/`seed`.

## 9. Demo-доступ

После `seed` доступны следующие учетные записи:

- `admin@edulens.local` / `admin123`
- `committee@edulens.local` / `committee123`
- `school1@edulens.local` / `school123`
- `kindergarten1@edulens.local` / `kindergarten123`

## 10. Короткая памятка

Для обычной локальной разработки:

```bash
pnpm install
cp packages/api/.env.example packages/api/.env
docker compose up -d postgres
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Для быстрой локальной проверки production-like режима:

```bash
docker compose up -d postgres
pnpm build
pnpm db:migrate:prod
pnpm db:seed:prod
pnpm --filter @edulens/api start
```
