# Bunhono Type Definitions

This directory contains TypeScript definitions for Bunhono (Bun + Hono) to provide proper TypeScript support for your TinyBattleArenaPro project.

## Files

### `bunhono.d.ts`
Core type definitions for:
- **Bun Runtime**: Global `Bun` object, file operations, server creation
- **Hono Framework**: Context, Hono class, middleware types
- **Zod Integration**: Type definitions for `@hono/zod-validator`
- **Global Types**: Process, Crypto, Console globals

### `bun-extended.d.ts`
Extended type definitions for:
- **Advanced Bun APIs**: File system, process management, networking
- **SQLite Support**: Database operations and interfaces
- **Web APIs**: Complete Request/Response, Headers, FormData, Blob interfaces
- **Stream APIs**: ReadableStream, WritableStream, TransformStream
- **Event System**: EventTarget, Event, AbortController interfaces

## Usage

The type definitions are automatically included in your project through the `tsconfig.json` configuration:

```json
{
  "compilerOptions": {
    "typeRoots": ["./node_modules/@types", "./types"],
    // ... other options
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    "types/**/*.d.ts"
  ]
}
```

## Features

### ✅ Resolved TypeScript Errors
- `process.env` access
- `crypto.randomUUID()` calls
- `Bun.file()` operations
- Hono context and middleware types
- Zod validation integration

### ✅ Full Type Safety
- Request/Response handling
- File system operations
- Database operations (SQLite)
- Stream processing
- Event handling

### ✅ Development Experience
- IntelliSense support
- Auto-completion
- Type checking
- Error prevention

## Example Usage

```typescript
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

// Type-safe context
type Context = {
  Variables: {
    requestId: string;
  };
};

const app = new Hono<Context>();

// Middleware with proper types
app.use('*', async (c, next) => {
  const requestId = crypto.randomUUID(); // ✅ Type-safe
  c.set('requestId', requestId);
  await next();
});

// Route with validation
const userSchema = z.object({
  name: z.string(),
  email: z.string().email(),
});

app.post('/users', zValidator('json', userSchema), async (c) => {
  const data = c.req.valid('json'); // ✅ Type-safe validated data
  return c.json({ success: true, data });
});

// File operations
app.get('/file/:path', async (c) => {
  const path = c.req.param('path');
  const file = Bun.file(path); // ✅ Type-safe
  const content = await file.text();
  return c.text(content);
});
```

## Troubleshooting

### TypeScript Still Shows Errors
1. Make sure `types/**/*.d.ts` is included in your `tsconfig.json`
2. Restart your TypeScript language server
3. Check that `@types/node` is installed as a dev dependency

### Missing Types
If you encounter missing types for specific Bun APIs:
1. Check if they're covered in `bun-extended.d.ts`
2. Add custom type definitions as needed
3. Consider using `bun-types` package for additional coverage

### Build Issues
If you encounter build issues:
1. Ensure `skipLibCheck: true` is set in `tsconfig.json`
2. Check that all dependencies are properly installed
3. Verify that the type definitions don't conflict with existing ones

## Contributing

When adding new type definitions:
1. Follow the existing structure and naming conventions
2. Add comprehensive JSDoc comments for complex types
3. Test the types with actual Bun/Hono code
4. Update this README if adding new features

## Dependencies

The type definitions work with:
- **Bun**: Latest version
- **Hono**: ^3.12.0
- **Zod**: ^3.22.4
- **@hono/zod-validator**: ^0.2.1

## License

These type definitions are part of the TinyBattleArenaPro project and follow the same MIT license.
