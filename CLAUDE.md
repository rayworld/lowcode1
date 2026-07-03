# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Enterprise Low-Code Development Platform** — a full-stack platform for building modern web applications through visual design, data modeling, form building, and workflow orchestration.

**Tech Stack**: React 19 + Vite (frontend), NestJS 11 (backend), PostgreSQL (database), Prisma 6 (ORM), pnpm + Turborepo (monorepo)

> **Note**: Before running any commands, install dependencies with `pnpm install --no-frozen-lockfile`.

## Commands

```bash
# Infrastructure
pnpm docker:up              # Start PostgreSQL + Redis via Docker Compose
pnpm docker:down            # Stop containers

# Database
pnpm db:migrate             # Run Prisma migrations
pnpm db:generate            # Regenerate Prisma client
pnpm db:studio              # Open Prisma Studio (DB GUI)
pnpm db:seed                # Seed demo data

# Development
pnpm dev                    # Start all apps in dev mode
pnpm dev:web                # Start only frontend (Vite, port 5173)
pnpm dev:server             # Start only backend (NestJS, port 3000)

# Build & Test
pnpm build                  # Build all packages and apps
pnpm test                   # Run all tests
pnpm test:unit              # Run unit tests (Vitest)
pnpm lint                   # Run ESLint across all packages
pnpm lint:fix               # Auto-fix lint issues
pnpm format                 # Format with Prettier
pnpm clean                  # Clean all dist/node_modules

# Testing
cd packages/workflow-engine && pnpm test   # Run workflow engine unit tests
cd packages/form-engine && pnpm test       # Run form validation unit tests
cd apps/web && pnpm test                   # Run web vitest tests
cd apps/web && pnpm test:e2e               # Run Playwright E2E tests
cd apps/web && pnpm test:e2e:ui            # Playwright UI mode

# Per-package (from project root)
cd apps/server && npx prisma migrate dev --name <name>  # Create migration
cd apps/web && pnpm test                   # Run web tests with Vitest
```

## Architecture

### Monorepo Structure

```
lowcode-platform/
├── apps/
│   ├── web/                    # React SPA (Vite + Tailwind CSS 4)
│   │   └── src/
│   │       ├── pages/          # Route pages grouped by feature
│   │       │   ├── app/        # App list/management
│   │       │   ├── designer/   # Visual page designer
│   │       │   ├── data-model/ # Data model designer
│   │       │   ├── form-builder/
│   │       │   ├── workflow/   # Workflow orchestration
│   │       │   ├── settings/
│   │       │   └── admin/
│   │       ├── components/     # Shared UI components
│   │       ├── stores/         # Zustand stores (auth, app)
│   │       ├── lib/            # API client, utilities
│   │       └── styles/         # Global CSS (Tailwind)
│   └── server/                 # NestJS API server
│       └── src/
│           ├── modules/        # Feature modules (auth, application, data-model, page, form, workflow, permission)
│           ├── common/         # Shared guards, decorators, interceptors
│           ├── database/       # Prisma service, dynamic schema management, seed
│           └── main.ts
├── packages/                   # Shared libraries
│   ├── ui/                     # Component library (Radix UI + Tailwind)
│   │   └── src/primitives/     # Button, Input, Modal, Select, Switch, Tabs, etc.
│   ├── designer-core/          # Drag-and-drop designer engine (dnd-kit + Zustand)
│   ├── form-engine/            # Form rendering & Zod validation engine
│   ├── workflow-engine/        # Workflow execution engine (state machine)
│   ├── data-model-core/        # Prisma schema generator, REST API generator
│   └── shared-types/           # TypeScript type definitions shared across apps
├── tooling/                    # Shared dev configs (ESLint, TypeScript)
└── docker/                     # Docker Compose (PostgreSQL, Redis)
```

### Data Flow

```
React SPA (Vite) ──HTTP/WebSocket──> NestJS API ──Prisma──> PostgreSQL
     │                                 │
  Zustand stores                  Module structure:
  - authStore (JWT token)         auth → data-model → page/form → workflow → permission
  - appStore (current app)
  - designerStore (immer + undo/redo via zustand/immer middleware)
```

### Key Packages

| Package | Tech | Purpose |
|---------|------|---------|
| `@lowcode/ui` | Radix UI + Tailwind + cva | Accessible UI primitives |
| `@lowcode/designer-core` | dnd-kit + Zustand + Immer | Drag-drop page designer engine |
| `@lowcode/form-engine` | Zod | JSON Schema form renderer + validation |
| `@lowcode/workflow-engine` | Custom state machine | Workflow DAG traversal and execution |
| `@lowcode/data-model-core` | — | Prisma schema / REST API code generator |
| `@lowcode/shared-types` | TypeScript | Shared type definitions |

### Key Design Patterns

- **Singleton ComponentRegistry**: `packages/designer-core/src/core/ComponentRegistry.ts` — registers component definitions globally
- **Zustand + Immer**: Designer store uses `zustand/middleware/immer` for immutable state with undo/redo history stack
- **NestJS module-per-feature**: Each backend feature has its own module, controller, and service
- **Dynamic schema management**: `apps/server/src/database/dynamic-schema.service.ts` — creates real PostgreSQL tables for user-defined entities via `$executeRawUnsafe`
- **Workflow execution**: `packages/workflow-engine/src/WorkflowExecutor.ts` — traverses a node/edge DAG using a state machine pattern

### Prisma Schema (Core Tables)

The platform stores metadata in these tables (defined in `apps/server/prisma/schema.prisma`):
- **User** — platform users with roles
- **Application** — workspaces containing user's apps
- **Entity / Field / Relation** — data model definitions
- **Page** — designer page configs (JSON component trees)
- **Form** — form schemas (JSON Schema format)
- **Workflow / WorkflowInstance / WorkflowLog** — workflow definitions and execution traces
- **Role** — RBAC role definitions with permission configs

## Project Status (Phase C complete)

- ✅ Phase A: Monorepo skeleton, shared packages, frontend/backend apps, Docker Compose
- ✅ Phase B: Data model designer, dynamic table sync, auto CRUD API, relation diagram, API preview
- ✅ Phase C: Component renderers, data binding, page versioning, enhanced property panel
- ✅ Phase D: React Flow workflow designer, node config panel, approval/reject operations, WebSocket, audit logs
- ✅ Phase E: RBAC permission system, frontend permission gates, admin user/role management, test framework (Vitest + Playwright)
- ✅ Phase F: Docker multi-stage builds, Nginx config, production docker-compose, deployment guide, README

### Next Phases

| Phase | Focus | Duration |
|-------|-------|----------|
| **D** | Workflow engine full implementation + React Flow integration | ~4 days |
| **E** | RBAC permissions + integration testing | ~3 days |
| **F** | Test coverage, Docker images, deployment | ~3 days |

## API Endpoints

All endpoints are at `/api` and documented via Swagger at `/api/docs`.

| Route | Description |
|-------|-------------|
| `POST /api/auth/login` | Login (email + password) |
| `POST /api/auth/register` | Register new user |
| `GET/POST /api/applications` | List/Create applications |
| `GET/POST/PATCH/DELETE /api/applications/:id/pages` | Page CRUD |
| `GET/POST /api/applications/:id/data-model/entities` | Entity CRUD |
| `POST/DELETE /api/applications/:id/data-model/relations` | Relation management |
| `GET/POST/PATCH/DELETE /api/applications/:id/forms` | Form CRUD |
| `GET/POST/PATCH/DELETE /api/applications/:id/workflows` | Workflow CRUD |
| `POST /api/applications/:id/workflows/:id/instances` | Start workflow instance |
| `GET/POST/PATCH/DELETE /api/applications/:id/roles` | Role CRUD |

## Key Files to Know

### Frontend
- `apps/web/src/router.tsx` — All routes defined here
- `apps/web/src/stores/authStore.ts` — JWT auth state + role-based permissions
- `apps/web/src/components/PermissionGate.tsx` — Component-level permission check (`hasPermission`, `PermissionGate`)
- `apps/web/src/components/Layout.tsx` — Sidebar with permission-filtered navigation
- `apps/web/src/pages/designer/DesignerPage.tsx` — Main page designer entry (save/version/undo)
- `apps/web/src/pages/designer/usePageSave.ts` — Page save/publish/version management hook
- `apps/web/src/pages/designer/components/Canvas.tsx` — Drag-drop canvas with real component rendering
- `apps/web/src/pages/designer/components/ComponentPanel.tsx` — Draggable component palette
- `apps/web/src/pages/designer/components/PropertiesPanel.tsx` — Tabbed property editor (Props/Style/Data/Events)
- `apps/web/src/pages/designer/components/DataBindingEditor.tsx` — Entity field binding selector
- `apps/web/src/pages/data-model/DataModelPage.tsx` — Data model designer UI with relation diagram + API preview

### Backend
- `apps/server/src/main.ts` — App bootstrap (Swagger, CORS, validation)
- `apps/server/src/app.module.ts` — Module imports
- `apps/server/src/modules/auth/auth.service.ts` — JWT login/register
- `apps/server/src/modules/data-model/data-model.service.ts` — Entity/field/relation CRUD
- `apps/server/src/database/dynamic-schema.service.ts` — Dynamic table management
- `apps/server/src/database/seed.ts` — Demo data seeder

### Shared
- `packages/shared-types/src/index.ts` — All shared TypeScript types
- `packages/designer-core/src/core/DesignerStore.ts` — Designer undo/redo state (Zustand+Immer middleware)
- `packages/designer-core/src/core/ComponentRegistry.ts` — Component registration (singleton)
- `packages/designer-core/src/core/ComponentRenderer.tsx` — Maps component types to React renderers
- `packages/designer-core/src/renderers/*.tsx` — 10 component renderers (Container, Row, Text, TextInput, NumberInput, Select, Checkbox, Button, Table, Image)
- `packages/form-engine/src/validators.ts` — Zod validation from JSON Schema
- `packages/workflow-engine/src/WorkflowExecutor.ts` — Workflow state machine
- `packages/data-model-core/src/schema-generator.ts` — Prisma schema generator
