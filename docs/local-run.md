# EduLens Local Run

Короткий сценарий для первого локального запуска проекта.

## 1. Установить зависимости

```bash
pnpm install
```

## 2. Создать `.env` backend

```bash
cp packages/api/.env.example packages/api/.env
```

## 3. Поднять локальный PostgreSQL

```bash
docker compose up -d postgres
```

## 4. Применить миграции и загрузить demo-данные

```bash
pnpm db:migrate
pnpm db:seed
```

## 5. Запустить dev-режим

```bash
pnpm dev
```

После запуска:

- frontend: `http://localhost:5173`
- backend: `http://localhost:3000`
- API healthcheck: `http://localhost:3000/api/health`

## 6. Demo-пользователи

- `admin@edulens.local` / `admin123`
- `committee@edulens.local` / `committee123`
- `school1@edulens.local` / `school123`
- `kindergarten1@edulens.local` / `kindergarten123`

## 7. Если нужен единый адрес вместо Vite

Собрать проект и запустить backend, который отдает frontend сам:

```bash
pnpm build
pnpm db:migrate:prod
pnpm db:seed:prod
pnpm --filter @edulens/api start
```

Приложение будет доступно на `http://localhost:3000`.

## 8. Где читать дальше

- подробный запуск и production-like сценарии: [run.md](run.md)
- описание модулей и ролей: [project.md](project.md)
