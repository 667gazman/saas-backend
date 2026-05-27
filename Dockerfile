# Build stage
FROM node:18-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN apt-get update -y && apt-get install -y openssl
RUN npm ci

COPY prisma ./prisma
COPY tsconfig.json .
COPY src ./src

RUN npx prisma generate
RUN npm run build

# Runtime stage
FROM node:18-slim AS runtime
WORKDIR /app

COPY package.json package-lock.json ./
RUN apt-get update -y && apt-get install -y openssl
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma/client ./node_modules/.prisma/client

EXPOSE 3000
ENV NODE_ENV=production
CMD ["node", "dist/server.js"]
