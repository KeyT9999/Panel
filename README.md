# 🎨 Photoshop AI Studio

> SaaS plugin for Adobe Photoshop — AI-powered image editing right inside Photoshop.

## Architecture

```
┌─────────────────────────┐
│  Photoshop UXP Plugin   │  ← React + TypeScript
│  (apps/plugin)          │
└──────────┬──────────────┘
           │ HTTP / WebSocket
           ▼
┌─────────────────────────┐
│  NestJS API Gateway     │  ← Auth, Credit, Jobs
│  (apps/api)             │
└──────────┬──────────────┘
           │
     ┌─────┴─────┐
     ▼           ▼
┌─────────┐ ┌─────────┐
│ Redis   │ │ MongoDB │
│ BullMQ  │ │Mongoose │
└────┬────┘ └─────────┘
     │
     ▼
┌─────────────────────────┐
│  AI Providers           │
│  OpenAI │ Gemini │ Flux │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  Cloudflare R2 Storage  │
└─────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Plugin | React, TypeScript, Vite, Zustand, TailwindCSS |
| Backend | NestJS, TypeScript, Mongoose, BullMQ |
| Database | MongoDB 7 |
| Queue | Redis 7 + BullMQ |
| Storage | Cloudflare R2 (S3-compatible) |
| AI | OpenAI, Gemini, Flux/ComfyUI |
| Admin | Next.js, shadcn/ui |

## Prerequisites

- **Node.js** >= 20
- **pnpm** >= 9
- **Docker** & Docker Compose (for MongoDB + Redis)
- **Adobe Photoshop** 2023+ (for plugin testing)
- **Adobe UXP Developer Tool** (for loading plugin into Photoshop)

## Quick Start

### 1. Clone & Install

```bash
git clone <repo-url>
cd photoshop-ai-studio
pnpm install
```

### 2. Environment Setup

```bash
cp .env.example .env
# Edit .env with your API keys and database credentials
```

### 3. Start Infrastructure

```bash
cd docker
docker compose up -d mongodb redis
```

### 4. Run Development

```bash
# All apps
pnpm dev

# Individual apps
pnpm dev:api      # Backend on :3001
pnpm dev:plugin   # Plugin dev server on :3000
pnpm dev:admin    # Admin on :3002
```

### 5. Load Plugin in Photoshop

See [UXP Developer Tool Guide](docs/uxp-developer-tool.md) for detailed instructions.

Quick steps:
1. Build plugin: `pnpm build:plugin`
2. Open Photoshop + UXP Developer Tool
3. Add plugin → browse to `apps/plugin/manifest.json`
4. Click Load

## Project Structure

```
photoshop-ai-studio/
├── apps/
│   ├── plugin/             # Photoshop UXP Plugin (React + Vite)
│   │   ├── manifest.json   # UXP plugin manifest
│   │   └── src/
│   │       ├── features/   # Feature modules (auth, ai-edit, etc.)
│   │       ├── components/ # Shared components
│   │       ├── services/   # API client
│   │       ├── hooks/      # Custom React hooks
│   │       ├── store/      # Zustand stores
│   │       └── utils/      # Utilities
│   │
│   ├── api/                # NestJS Backend
│   │   └── src/
│   │       ├── modules/    # Feature modules
│   │       │   ├── auth/
│   │       │   ├── users/
│   │       │   ├── billing/
│   │       │   ├── credits/
│   │       │   ├── jobs/
│   │       │   ├── queue/
│   │       │   ├── storage/
│   │       │   ├── ai/
│   │       │   │   └── providers/  # OpenAI, Gemini, Flux
│   │       │   ├── prompt/
│   │       │   ├── history/
│   │       │   └── admin/
│   │       └── common/     # Shared infrastructure
│   │           ├── config/
│   │           ├── database/
│   │           │   └── schemas/    # Mongoose schemas
│   │           ├── guards/
│   │           ├── decorators/
│   │           ├── filters/
│   │           └── interceptors/
│   │
│   └── admin/              # Admin Dashboard (Next.js)
│
├── packages/
│   ├── shared/             # Shared types, constants, interfaces
│   └── ui/                 # Shared UI components
│
├── docker/
│   ├── docker-compose.yml  # MongoDB + Redis + API
│   └── Dockerfile.api      # Multi-stage API build
│
├── docs/
│   └── uxp-developer-tool.md  # UXP plugin loading & debugging guide
│
├── .env.example            # Environment template
└── README.md
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development |
| `pnpm dev:api` | Start backend only |
| `pnpm dev:plugin` | Start plugin dev server only |
| `pnpm dev:admin` | Start admin dashboard only |
| `pnpm build` | Build all apps |
| `pnpm build:plugin` | Build plugin for UXP loading |
| `pnpm lint` | Lint all apps |
| `pnpm format` | Format all files with Prettier |

## License

Private — All rights reserved.
