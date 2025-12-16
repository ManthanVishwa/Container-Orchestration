# Multi-stage build for Node.js backend
FROM node:22-alpine AS backend-build

WORKDIR /app

# Copy backend package files
COPY package*.json ./
RUN npm ci --only=production

# Copy backend source
COPY server ./server

# Build frontend
FROM node:22-alpine AS frontend-build

WORKDIR /app

# Copy frontend package files
COPY client/package*.json ./client/
WORKDIR /app/client
RUN npm ci

# Copy frontend source and build
COPY client ./
RUN npm run build

# Final stage
FROM node:22-alpine

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy backend from backend-build stage
COPY --from=backend-build --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=backend-build --chown=nodejs:nodejs /app/package*.json ./
COPY --from=backend-build --chown=nodejs:nodejs /app/server ./server

# Copy frontend build from frontend-build stage (Vite outputs to 'build' as configured)
COPY --from=frontend-build --chown=nodejs:nodejs /app/client/build ./client/build

# Switch to non-root user
USER nodejs

# Expose ports
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:5000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "server/index.js"]
