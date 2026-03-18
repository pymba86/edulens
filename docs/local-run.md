# EduLens Local Run

## 1. Установка зависимостей

```bash
pnpm install
```

## 2. Подготовка окружения

```bash
cp packages/api/.env.example packages/api/.env
```

## 3. Запуск PostgreSQL

```bash
docker compose up -d postgres
```

## 4. Применение миграций

```bash
pnpm db:migrate
```

## 5. Загрузка demo-данных

```bash
pnpm db:seed
```

## 6. Запуск в dev-режиме

```bash
pnpm dev
```

После запуска:

- frontend: `http://localhost:5173`
- backend: `http://localhost:3000`

## 7. Запуск в одном адресе

Если нужен запуск через собранный backend:

```bash
pnpm build
pnpm serve:app
```

После запуска:

- app: `http://localhost:3000`

## 8. Demo-пользователи

- `admin@edulens.local` / `admin123`
- `committee@edulens.local` / `committee123`
- `school1@edulens.local` / `school123`
- `kindergarten1@edulens.local` / `kindergarten123`
