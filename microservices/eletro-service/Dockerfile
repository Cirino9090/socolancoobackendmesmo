FROM node:18-alpine AS builder
WORKDIR /build

# Install dependencies first to leverage layer cache
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:18-alpine
WORKDIR /app

# Create non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /build/dist ./dist
COPY --from=builder /build/package*.json ./

# Install only production dependencies in the final image
RUN npm ci --omit=dev

ENV NODE_ENV=production
ENV PORT=3003
EXPOSE 3003

RUN chown -R appuser:appgroup /app
USER appuser

CMD ["node", "dist/index.js"]
