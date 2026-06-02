# Build stage
FROM node:20-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN apt-get update -y && apt-get upgrade -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
RUN npm ci --ignore-scripts

COPY prisma ./prisma
COPY tsconfig.json .
COPY src ./src

RUN npx prisma generate
RUN npm run build

# Runtime stage
FROM node:20-bookworm-slim AS runtime
WORKDIR /app

# Set production environment
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN apt-get update -y && \
    apt-get upgrade -y && \
    apt-get install -y openssl && \
    rm -rf /var/lib/apt/lists/*

RUN npm ci --omit=dev --ignore-scripts

COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/node_modules/.prisma/client ./node_modules/.prisma/client

USER node

EXPOSE 3000
CMD ["node", "dist/server.js"]
