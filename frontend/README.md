# Tiny Battle Arena Pro - Frontend

A Vite-powered React application with Phaser 3 game integration, featuring iframe loading and OOapi bridge for Bitcoin Ordinals.

## Features

- **Phaser 3 Game Engine**: Full 2D game development with TypeScript support
- **Vite Build System**: Fast development server and optimized builds
- **React Integration**: Modern React components with hooks
- **Iframe Loader**: Secure loading of external content
- **OOapi Bridge**: Bitcoin Ordinals integration for sprite loading
- **TypeScript**: Full type safety throughout the application

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   └── PhaserGame.tsx      # React component hosting Phaser
│   ├── game/
│   │   ├── Game.ts             # Main game class
│   │   ├── GameScene.ts        # Main game scene
│   │   └── OrdinalSpriteLoader.ts # Ordinal sprite loading
│   ├── utils/
│   │   └── gameGlobals.ts      # Global game variables
│   ├── App.tsx                 # Main React app
│   └── main.tsx               # Entry point
├── public/                    # Static assets
├── index.html                # HTML template
└── vite.config.ts            # Vite configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- Modern web browser with WebGL support

### Installation

```bash
# Install dependencies
bun install

# Start development server
bun run dev
```

The application will be available at `http://localhost:5174`

### Building for Production

```bash
# Build the application
bun run build

# Preview the production build
bun run preview
```

## Phaser + Vite Integration

### Key Features

1. **Module System**: Phaser is imported as an ES module
2. **Asset Loading**: Vite handles asset optimization and bundling
3. **Hot Reload**: Changes to game code trigger automatic reloads
4. **TypeScript Support**: Full type safety for Phaser development

### Configuration

The `vite.config.ts` includes:

- **CORS Support**: Enabled for iframe loading
- **Asset Optimization**: Proper handling of images, videos, and audio
- **Proxy Configuration**: Routes API calls to the backend server
- **Global Variables**: Proper handling of Phaser globals

## Iframe Loader & OOapi Bridge

### How It Works

1. **Secure Loading**: External content is loaded in hidden iframes
2. **OOapi Integration**: Uses the @open-ordinal/api library
3. **Sprite Extraction**: Automatically extracts sprite data from Ordinals
4. **Caching**: Implements sprite caching for performance

### Usage

```typescript
// Load a sprite from an Ordinal inscription
const spriteData = await ordinalLoader.loadSpriteById(
  'inscription_id_here', 
  'sprite_key'
);

// Create an animated sprite in Phaser
const sprite = await ordinalLoader.createAnimatedSprite(
  spriteData,
  x, y,
  { frameRate: 6, repeat: -1 }
);
```

### Security Considerations

- Iframes are loaded with minimal permissions
- Content is validated before processing
- Automatic cleanup of iframe elements
- CORS headers properly configured

## Game Architecture

### Scene Management

The game uses Phaser's scene system:

- **GameScene**: Main game scene with battle arena
- **Asset Loading**: Preloads all game assets
- **UI Management**: Handles game interface elements
- **State Management**: Tracks game state and player data

### Component Integration

React components provide:

- **Game Container**: Hosts the Phaser canvas
- **Loading States**: Shows loading progress
- **Error Handling**: Displays error messages
- **Lifecycle Management**: Proper cleanup and initialization

## Development

### Adding New Features

1. **Game Logic**: Add to `GameScene.ts`
2. **UI Components**: Create new React components
3. **Assets**: Place in `public/` directory
4. **Configuration**: Update `gameGlobals.ts`

### Debugging

- **Browser DevTools**: Use for JavaScript debugging
- **Phaser Debug**: Enable debug mode in game config
- **Vite DevTools**: Use for build and dependency debugging

### Performance Optimization

- **Asset Optimization**: Vite automatically optimizes assets
- **Code Splitting**: Dynamic imports for large modules
- **Caching**: Sprite and asset caching implemented
- **Memory Management**: Proper cleanup of game resources

## API Integration

### Backend Proxy

The Vite dev server proxies API calls to the backend:

- `/api/*` → Backend API endpoints
- `/config` → Server configuration
- `/ordinals` → Ordinal-related endpoints
- `/battle` → Battle system endpoints

### Configuration

Update `vite.config.ts` to modify proxy settings:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true
    }
  }
}
```

## Deployment

### Build Process

1. **TypeScript Compilation**: `tsc -b`
2. **Vite Build**: Optimized production build
3. **Asset Optimization**: Images, videos, and audio optimized
4. **Bundle Splitting**: Automatic code splitting

### Production Considerations

- **CDN**: Serve static assets from CDN
- **Caching**: Implement proper caching headers
- **Compression**: Enable gzip/brotli compression
- **Security**: Configure CSP headers for iframe loading

## Troubleshooting

### Common Issues

1. **Phaser Not Loading**: Check if Phaser is properly installed
2. **Asset Loading Errors**: Verify asset paths in `public/`
3. **Iframe Loading Issues**: Check CORS configuration
4. **TypeScript Errors**: Ensure all types are properly imported

### Debug Commands

```bash
# Check TypeScript compilation
bun run type-check

# Lint code
bun run lint

# Build with verbose output
bun run build --debug
```

## Contributing

1. Follow TypeScript best practices
2. Use proper Phaser patterns
3. Implement proper error handling
4. Add tests for new features
5. Update documentation

## License

This project is part of Tiny Battle Arena Pro. See the main project license for details.
# TinyBattleArena
