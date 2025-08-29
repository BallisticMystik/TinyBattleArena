// Type definitions for Bunhono (Bun + Hono)
// This file provides TypeScript support for Bun runtime and Hono framework

declare global {
  // Bun global types
  const Bun: {
    file(path: string): BunFile;
    serve(options: BunServeOptions): Server;
    env: Record<string, string | undefined>;
    version: string;
    platform: string;
    arch: string;
    pid: number;
    uptime(): number;
    memoryUsage(): {
      rss: number;
      heapTotal: number;
      heapUsed: number;
      external: number;
      arrayBuffers: number;
    };
  };

  interface BunFile {
    text(): Promise<string>;
    json(): Promise<any>;
    arrayBuffer(): Promise<ArrayBuffer>;
    stream(): ReadableStream;
    size: number;
    type: string;
    lastModified: number;
  }

  interface BunServeOptions {
    port?: number;
    hostname?: string;
    fetch: (request: Request) => Response | Promise<Response>;
    error?: (error: Error) => Response | Promise<Response>;
  }

  interface Server {
    port: number;
    hostname: string;
    stop(): void;
  }

  // Process global types for Bun
  namespace NodeJS {
    interface Process {
      env: Record<string, string | undefined>;
      uptime(): number;
      exit(code?: number): never;
      on(event: string, listener: (...args: any[]) => void): this;
      off(event: string, listener: (...args: any[]) => void): this;
      once(event: string, listener: (...args: any[]) => void): this;
    }
  }

  const process: NodeJS.Process;

  // Crypto global types
  interface Crypto {
    randomUUID(): string;
    getRandomValues<T extends Int8Array | Int16Array | Int32Array | Uint8Array | Uint16Array | Uint32Array | Uint8ClampedArray | Float32Array | Float64Array | DataView | null>(array: T): T;
  }

  const crypto: Crypto;

  // Console global types
  interface Console {
    log(...args: any[]): void;
    error(...args: any[]): void;
    warn(...args: any[]): void;
    info(...args: any[]): void;
    debug(...args: any[]): void;
  }

  const console: Console;
}

// Hono specific types
declare module 'hono' {
  export interface Context<T = any, E = any> {
    req: Request;
    res: Response;
    env: E;
    var: T;
    set(key: string, value: any): void;
    get(key: string): any;
    header(name: string, value: string): void;
    json(data: any, status?: number, headers?: Record<string, string>): Response;
    html(html: string, status?: number, headers?: Record<string, string>): Response;
    text(text: string, status?: number, headers?: Record<string, string>): Response;
    redirect(url: string, status?: number): Response;
    notFound(): Response;
  }

  export class Hono<T = any, E = any> {
    constructor();
    
    // Route methods
    get(path: string, handler: (c: Context<T, E>) => Response | Promise<Response>): this;
    post(path: string, handler: (c: Context<T, E>) => Response | Promise<Response>): this;
    put(path: string, handler: (c: Context<T, E>) => Response | Promise<Response>): this;
    delete(path: string, handler: (c: Context<T, E>) => Response | Promise<Response>): this;
    patch(path: string, handler: (c: Context<T, E>) => Response | Promise<Response>): this;
    options(path: string, handler: (c: Context<T, E>) => Response | Promise<Response>): this;
    head(path: string, handler: (c: Context<T, E>) => Response | Promise<Response>): this;
    
    // All methods
    all(path: string, handler: (c: Context<T, E>) => Response | Promise<Response>): this;
    
    // Middleware
    use(path: string, middleware: (c: Context<T, E>, next: () => Promise<void>) => Promise<void>): this;
    use(middleware: (c: Context<T, E>, next: () => Promise<void>) => Promise<void>): this;
    
    // Route mounting
    route(path: string, app: Hono<T, E>): this;
    
    // Error handling
    onError(handler: (err: Error, c: Context<T, E>) => Response | Promise<Response>): this;
    notFound(handler: (c: Context<T, E>) => Response | Promise<Response>): this;
    
    // Fetch method for Bun
    fetch(request: Request): Response | Promise<Response>;
  }

  // Middleware types
  export function cors(options?: {
    origin?: string | string[] | ((origin: string) => boolean);
    allowMethods?: string[];
    allowHeaders?: string[];
    exposeHeaders?: string[];
    credentials?: boolean;
    maxAge?: number;
  }): (c: Context, next: () => Promise<void>) => Promise<void>;

  export function logger(options?: {
    format?: string;
    stream?: { write: (str: string) => void };
  }): (c: Context, next: () => Promise<void>) => Promise<void>;

  export function prettyJSON(options?: {
    space?: number;
  }): (c: Context, next: () => Promise<void>) => Promise<void>;
}

declare module '@hono/zod-validator' {
  import { z } from 'zod';
  import { Context } from 'hono';

  export function zValidator<T extends z.ZodType>(
    target: 'json' | 'form' | 'query' | 'header',
    schema: T
  ): (c: Context, next: () => Promise<void>) => Promise<void>;
}

declare module 'zod' {
  export class ZodType<T = any> {
    parse(data: unknown): T;
    safeParse(data: unknown): { success: true; data: T } | { success: false; error: any };
  }

  export const z: {
    string(): z.ZodString;
    number(): z.ZodNumber;
    boolean(): z.ZodBoolean;
    object<T extends Record<string, z.ZodType>>(schema: T): z.ZodObject<T>;
    array<T extends z.ZodType>(schema: T): z.ZodArray<T>;
    union<T extends readonly z.ZodType[]>(schemas: T): z.ZodUnion<T>;
    literal<T extends string | number | boolean>(value: T): z.ZodLiteral<T>;
    enum<T extends Record<string, string | number>>(enum_: T): z.ZodEnum<keyof T>;
    optional<T extends z.ZodType>(schema: T): z.ZodOptional<T>;
    nullable<T extends z.ZodType>(schema: T): z.ZodNullable<T>;
    nullish<T extends z.ZodType>(schema: T): z.ZodNullish<T>;
    default<T extends z.ZodType>(schema: T, defaultValue: any): z.ZodDefault<T>;
  };

  export interface z {
    ZodString: new () => z.ZodString;
    ZodNumber: new () => z.ZodNumber;
    ZodBoolean: new () => z.ZodBoolean;
    ZodObject: new <T extends Record<string, z.ZodType>>(schema: T) => z.ZodObject<T>;
    ZodArray: new <T extends z.ZodType>(schema: T) => z.ZodArray<T>;
    ZodUnion: new <T extends readonly z.ZodType[]>(schemas: T) => z.ZodUnion<T>;
    ZodLiteral: new <T extends string | number | boolean>(value: T) => z.ZodLiteral<T>;
    ZodEnum: new <T extends Record<string, string | number>>(enum_: T) => z.ZodEnum<keyof T>;
    ZodOptional: new <T extends z.ZodType>(schema: T) => z.ZodOptional<T>;
    ZodNullable: new <T extends z.ZodType>(schema: T) => z.ZodNullable<T>;
    ZodNullish: new <T extends z.ZodType>(schema: T) => z.ZodNullish<T>;
    ZodDefault: new <T extends z.ZodType>(schema: T, defaultValue: any) => z.ZodDefault<T>;
  }
}

export {};
