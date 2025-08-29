# TinyBattleArenaPro

A browser-based Tiny Vikings battle game built with Bun + Hono + Phaser + Bitcoin Ordinals.

## Quick Start

```bash
# Install dependencies
bun install

# Copy environment variables
cp env.example .env

# Start development server
bun run dev
```

The server will start on `http://localhost:3000`

## Available Scripts

- `bun run dev` - Start development server with hot reload
- `bun run start` - Start production server
- `bun run test` - Run test suite
- `bun run build` - Build for production

## API Endpoints

- `GET /health` - Health check
- `GET /version` - Version information
- `GET /config` - Client configuration
- `GET /ordinals/:id` - Ordinal asset proxy (coming soon)
- `POST /battle/resolve` - Battle resolution (coming soon)

## Architecture

- **Runtime**: Bun
- **Web Framework**: Hono
- **Game Engine**: Phaser 3
- **Assets**: Bitcoin Ordinals via Open Ordinal API
- **Validation**: Zod

## Development

This project uses:
- TypeScript for type safety
- Hono for the web framework
- Zod for validation
- Bun for fast development and runtime

## Environment Variables

Copy `env.example` to `.env` and configure:

- `PORT` - Server port (default: 3000)
- `ORDINALS_API_BASE` - Open Ordinal API base URL
- `BUILD_ID` - Build identifier
- `LOG_LEVEL` - Logging level
# TinyBattleArena
