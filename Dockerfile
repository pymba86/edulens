# stage builder
FROM node:23.11.0-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm@^10.0.0

COPY . .

RUN pnpm install --frozen-lockfile
RUN pnpm run -r build
RUN pnpm deploy --legacy --filter="@edulens/api" --prod build

# stage image
FROM node:23.11.0-alpine

WORKDIR /app

RUN chown node:node ./
USER node

COPY --from=builder /app/build .

EXPOSE 3000

ENTRYPOINT ["node", "lib/index.js"]
CMD ["server"]
