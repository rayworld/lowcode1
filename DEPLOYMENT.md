# Deployment Guide

## Prerequisites

- Docker & Docker Compose v2
- Node.js 20+ (for local dev only)
- pnpm 9+

## Quick Start (Production)

```bash
# 1. Clone & enter
git clone <repo> lowcode-platform
cd lowcode-platform

# 2. Configure environment
cp .env.example .env
# Edit .env - set JWT_SECRET to a strong random value

# 3. Start all services
pnpm docker:prod:up

# 4. Run database migrations
docker exec lowcode-server npx prisma migrate deploy

# 5. Seed demo data (optional)
docker exec lowcode-server npx tsx src/database/seed.ts

# 6. Open in browser
open http://localhost
```

## Architecture

```
┌──────────┐    ┌──────────┐    ┌────────────┐
│  Nginx   │───▶│  NestJS  │───▶│ PostgreSQL │
│  (web)   │    │ (server) │    └────────────┘
└──────────┘    │          │    ┌────────────┐
                │          │───▶│   Redis    │
                └──────────┘    └────────────┘
```

## Docker Images

### `lowcode-web` (Nginx)
- Serves built SPA from `/usr/share/nginx/html`
- Proxies `/api/*` and `/ws/*` to the server
- Gzip compression enabled

### `lowcode-server` (NestJS)
- Multi-stage build (builder → runner)
- Prisma client generated at build time
- Runs via tini for proper signal handling
- Health check on `/api/docs`

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | postgresql://... | PostgreSQL connection string |
| `JWT_SECRET` | (required) | Secret key for JWT signing |
| `JWT_EXPIRATION` | `7d` | Token expiry duration |
| `PORT` | `3000` | Server port |
| `DB_PASSWORD` | `lowcode` | PostgreSQL password (production compose) |

## Deployment Steps

### 1. Database Migration

```bash
# Local
cd apps/server && npx prisma migrate dev --name init

# Production
docker exec lowcode-server npx prisma migrate deploy
```

### 2. Seed Data (Optional)

```bash
docker exec lowcode-server npx tsx src/database/seed.ts
```

Creates:
- Admin user: `admin@lowcode.com` / `admin123`
- Demo application with entities, pages, and roles
- Default admin and viewer roles

### 3. Verify

```bash
# Health checks
curl http://localhost/health          # → "healthy"
curl http://localhost/api/docs        # → Swagger UI

# Login
curl -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@lowcode.com","password":"admin123"}'
```

## Manual Deployment (without Docker)

### Backend

```bash
cd apps/server
pnpm install
npx prisma generate
npx prisma migrate deploy
pnpm build
pnpm start:prod
```

### Frontend

```bash
cd apps/web
pnpm install
pnpm build
# Serve apps/web/dist with any static server
```

## Security Checklist

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Change default admin password after first login
- [ ] Set `DB_PASSWORD` to a strong password
- [ ] Enable HTTPS (use reverse proxy like Caddy/Traefik)
- [ ] Restrict database access to application only
- [ ] Enable rate limiting on auth endpoints
- [ ] Regular database backups
