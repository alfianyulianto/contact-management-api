# ---- Stage 1: Build the application ----
FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npx prisma generate

RUN echo "Prisma generated successfully..."

RUN npm run build

RUN echo "Build completed successfully..."

# ---- Stage 2: Run the application ----
FROM node:24-alpine AS runner

WORKDIR /app

RUN echo "Running application..."

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/generated ./generated
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist

ARG APP_PORT=3000

EXPOSE $APP_PORT

RUN echo "Application is running on port $APP_PORT..."

CMD ["node", "dist/src/main.js"]