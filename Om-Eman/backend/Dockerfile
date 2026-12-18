
# ==========================================
# Stage 1: BUILDER
# Install dependencies, generate Prisma Client
# and compile TypeScript
# ==========================================

FROM node:22-alpine AS builder

WORKDIR /app

# Install compatibility library
RUN apk add --no-cache libc6-compat

# Copy package manifests first for better caching
COPY package.json package-lock.json ./

# Install all dependencies required for building
RUN npm ci

# Copy source code
COPY . .

# Generate Prisma Client using Prisma 7 config
RUN npx prisma generate --config prisma7.config.ts

# Compile TypeScript
RUN npm run build


# ==========================================
# Stage 2: PRODUCTION DEPENDENCIES
# Install runtime dependencies only
# ==========================================

FROM node:22-alpine AS prod-deps

WORKDIR /app

RUN apk add --no-cache libc6-compat

COPY package.json package-lock.json ./

# Install production dependencies only
RUN npm ci --omit=dev \
    && npm cache clean --force


#For Prisma 7, we need to copy the generated Prisma Client to the production image

# ==========================================
# Stage: MIGRATOR (existing database, shipping migration and seed)
# ==========================================
FROM node:22-alpine AS migrator

WORKDIR /app
RUN apk add --no-cache libc6-compat

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma7.config.ts ./prisma7.config.ts
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/data ./data

USER node
CMD ["sh", "-ec", "if [ -d prisma/migrations ]; then npx prisma migrate deploy --config prisma7.config.ts; fi; exec node dist/deployment/shipping-startup.js --payments"]


# ==========================================
# Stage 3: PRODUCTION
# Minimal runtime image
# ==========================================

FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Create writable logs directory for non-root user
RUN mkdir -p /app/logs \
    && chown -R node:node /app/logs

# Copy production dependencies
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules

# Copy generated Prisma Client
COPY --from=builder --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma

# Copy package metadata
COPY --chown=node:node package.json ./

# Copy compiled application
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/data ./data

# Copy Prisma schema and migrations
COPY --from=builder --chown=node:node /app/prisma ./prisma

# Copy Prisma 7 configuration
COPY --from=builder --chown=node:node /app/prisma7.config.ts ./prisma7.config.ts

# Run as non-root user
USER node

EXPOSE 3000

ENTRYPOINT ["sh", "-ec", "node dist/deployment/shipping-startup.js --payments && exec \"$@\"", "--"]
CMD ["node", "dist/server.js"]
