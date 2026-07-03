# LowCode Platform

企业级低代码开发平台 — 帮助开发者和业务人员通过可视化方式快速构建现代化 Web 应用。

## Features

- **🎨 可视化页面设计器** — 拖拽式页面构建，组件面板、Canvas、属性面板三栏布局
- **🗃️ 全功能数据建模** — 可视化实体/字段/关系设计，自动生成数据库表和 REST API
- **📝 表单构建器** — JSON Schema 驱动表单设计，Zod 运行时验证
- **⚙️ 工作流编排** — React Flow 可视化编排，支持审批/条件/自动/通知/定时节点
- **🔐 权限管理** — RBAC 权限模型，按钮级权限控制，用户/角色管理

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS 4, Radix UI |
| Backend | NestJS 11, Prisma 6, PostgreSQL, JWT |
| Workflow | React Flow (@xyflow/react), BullMQ (pending) |
| Monorepo | pnpm workspace, Turborepo |

## Quick Start

```bash
# Start infrastructure
pnpm docker:up

# Install dependencies
pnpm install

# Run migrations
cd apps/server && npx prisma migrate dev --name init && npx tsx src/database/seed.ts

# Start dev servers
pnpm dev
```

## Project Structure

```
apps/
├── web/          # React SPA (port 5173)
└── server/       # NestJS API (port 3000)
packages/
├── ui/           # Component library (Radix UI)
├── designer-core/# Drag-drop design engine
├── form-engine/  # Form renderer + Zod validation
├── workflow-engine/ # Workflow state machine
├── data-model-core/ # Schema/API code generators
└── shared-types/ # TypeScript type definitions
```

## Documentation

- [Deployment Guide](DEPLOYMENT.md)
- APIs: Swagger at `/api/docs` when server is running

## License

MIT
