// Extended Bun type definitions
// Additional Bun-specific APIs and utilities

declare global {
  // Extended Bun global types
  namespace Bun {
    // File system operations
    function write(path: string, data: string | Buffer | Uint8Array): Promise<number>;
    function read(path: string): Promise<Buffer>;
    function exists(path: string): Promise<boolean>;
    function mkdir(path: string, options?: { recursive?: boolean }): Promise<void>;
    function rm(path: string, options?: { recursive?: boolean; force?: boolean }): Promise<void>;
    function rename(oldPath: string, newPath: string): Promise<void>;
    function copyFile(src: string, dest: string): Promise<void>;
    function file(path: string): File;
    
    // Process and system
    function spawn(command: string[], options?: {
      cwd?: string;
      env?: Record<string, string>;
      stdio?: ('pipe' | 'inherit' | 'ignore')[];
      onExit?: (code: number, signal: string) => void;
    }): Process;
    
    function sleep(ms: number): Promise<void>;
    function hash(data: string | Buffer | Uint8Array, algorithm?: 'md5' | 'sha1' | 'sha256' | 'sha512'): string;
    
    // Network utilities
    function fetch(url: string, options?: RequestInit): Promise<Response>;
    function serveTLS(options: {
      port?: number;
      hostname?: string;
      cert: string;
      key: string;
      fetch: (request: Request) => Response | Promise<Response>;
    }): Server;
    
    // Database
    function sqlite(path: string): SQLiteDatabase;
    
    // JSC specific
    function gc(): void;
    function heapStats(): {
      total_heap_size: number;
      total_heap_size_executable: number;
      total_physical_size: number;
      total_available_size: number;
      used_heap_size: number;
      heap_size_limit: number;
      malloced_memory: number;
      peak_malloced_memory: number;
      does_zap_garbage: number;
    };
  }
  
  // Process interface
  interface Process {
    pid: number;
    ppid: number;
    platform: string;
    arch: string;
    version: string;
    versions: Record<string, string>;
    title: string;
    argv: string[];
    execArgv: string[];
    execPath: string;
    cwd(): string;
    chdir(path: string): void;
    kill(pid: number, signal?: string): boolean;
    exit(code?: number): never;
    on(event: string, listener: (...args: any[]) => void): this;
    off(event: string, listener: (...args: any[]) => void): this;
    once(event: string, listener: (...args: any[]) => void): this;
    emit(event: string, ...args: any[]): boolean;
    listenerCount(event: string): number;
    removeAllListeners(event?: string): this;
    setMaxListeners(n: number): this;
    getMaxListeners(): number;
    eventNames(): string[];
    prependListener(event: string, listener: (...args: any[]) => void): this;
    prependOnceListener(event: string, listener: (...args: any[]) => void): this;
  }
  
  // SQLite database interface
  interface SQLiteDatabase {
    query(sql: string, params?: any[]): SQLiteQueryResult;
    run(sql: string, params?: any[]): SQLiteRunResult;
    prepare(sql: string): SQLiteStatement;
    close(): void;
    transaction<T>(fn: () => T): T;
  }
  
  interface SQLiteQueryResult {
    columns: string[];
    rows: any[][];
  }
  
  interface SQLiteRunResult {
    lastInsertRowId: number;
    changes: number;
  }
  
  interface SQLiteStatement {
    run(params?: any[]): SQLiteRunResult;
    get(params?: any[]): any;
    all(params?: any[]): any[];
    finalize(): void;
  }
  
  // Enhanced Request interface for Bun
  interface Request {
    readonly url: string;
    readonly method: string;
    readonly headers: Headers;
    readonly body: ReadableStream | null;
    readonly bodyUsed: boolean;
    readonly cache: RequestCache;
    readonly credentials: RequestCredentials;
    readonly destination: RequestDestination;
    readonly integrity: string;
    readonly keepalive: boolean;
    readonly mode: RequestMode;
    readonly redirect: RequestRedirect;
    readonly referrer: string;
    readonly referrerPolicy: ReferrerPolicy;
    readonly signal: AbortSignal;
    arrayBuffer(): Promise<ArrayBuffer>;
    blob(): Promise<Blob>;
    formData(): Promise<FormData>;
    json(): Promise<any>;
    text(): Promise<string>;
    clone(): Request;
  }
  
  // Enhanced Response interface for Bun
  interface Response {
    readonly headers: Headers;
    readonly ok: boolean;
    readonly redirected: boolean;
    readonly status: number;
    readonly statusText: string;
    readonly type: ResponseType;
    readonly url: string;
    readonly body: ReadableStream | null;
    readonly bodyUsed: boolean;
    arrayBuffer(): Promise<ArrayBuffer>;
    blob(): Promise<Blob>;
    formData(): Promise<FormData>;
    json(): Promise<any>;
    text(): Promise<string>;
    clone(): Response;
  }
  
  // Headers interface
  interface Headers {
    append(name: string, value: string): void;
    delete(name: string): void;
    get(name: string): string | null;
    has(name: string): boolean;
    set(name: string, value: string): void;
    forEach(callback: (value: string, key: string, parent: Headers) => void): void;
    entries(): IterableIterator<[string, string]>;
    keys(): IterableIterator<string>;
    values(): IterableIterator<string>;
    [Symbol.iterator](): IterableIterator<[string, string]>;
  }
  
  // FormData interface
  interface FormData {
    append(name: string, value: string | Blob, filename?: string): void;
    delete(name: string): void;
    get(name: string): string | File | null;
    getAll(name: string): (string | File)[];
    has(name: string): boolean;
    set(name: string, value: string | Blob, filename?: string): void;
    forEach(callback: (value: string | File, key: string, parent: FormData) => void): void;
    entries(): IterableIterator<[string, string | File]>;
    keys(): IterableIterator<string>;
    values(): IterableIterator<string | File>;
    [Symbol.iterator](): IterableIterator<[string, string | File]>;
  }
  
  // Blob interface
  interface Blob {
    readonly size: number;
    readonly type: string;
    arrayBuffer(): Promise<ArrayBuffer>;
    slice(start?: number, end?: number, contentType?: string): Blob;
    stream(): ReadableStream;
    text(): Promise<string>;
  }
  
  // File interface extends Blob
  interface File extends Blob {
    readonly name: string;
    readonly lastModified: number;
    exists(): Promise<boolean>;
  }
  
  // AbortSignal interface
  interface AbortSignal {
    readonly aborted: boolean;
    onabort: ((this: AbortSignal, ev: Event) => any) | null;
    addEventListener(type: string, listener: EventListener): void;
    removeEventListener(type: string, listener: EventListener): void;
  }
  
  // AbortController interface
  interface AbortController {
    readonly signal: AbortSignal;
    abort(): void;
  }
  
  // Event interface
  interface Event {
    readonly type: string;
    readonly target: EventTarget | null;
    readonly currentTarget: EventTarget | null;
    readonly eventPhase: number;
    readonly bubbles: boolean;
    readonly cancelable: boolean;
    readonly defaultPrevented: boolean;
    readonly isTrusted: boolean;
    readonly timeStamp: number;
    preventDefault(): void;
    stopPropagation(): void;
    stopImmediatePropagation(): void;
    initEvent(type: string, bubbles?: boolean, cancelable?: boolean): void;
  }
  
  // EventTarget interface
  interface EventTarget {
    addEventListener(type: string, listener: EventListener, options?: boolean | AddEventListenerOptions): void;
    removeEventListener(type: string, listener: EventListener, options?: boolean | EventListenerOptions): void;
    dispatchEvent(event: Event): boolean;
  }
  
  // EventListener type
  type EventListener = (event: Event) => void;
  
  // AddEventListenerOptions interface
  interface AddEventListenerOptions extends EventListenerOptions {
    once?: boolean;
    passive?: boolean;
    signal?: AbortSignal;
  }
  
  // EventListenerOptions interface
  interface EventListenerOptions {
    capture?: boolean;
  }
  
  // ReadableStream interface
  interface ReadableStream<T = any> {
    readonly locked: boolean;
    cancel(reason?: any): Promise<void>;
    getReader(): ReadableStreamDefaultReader<T>;
    tee(): [ReadableStream<T>, ReadableStream<T>];
  }
  
  // ReadableStreamDefaultReader interface
  interface ReadableStreamDefaultReader<T = any> {
    readonly closed: Promise<void>;
    cancel(reason?: any): Promise<void>;
    read(): Promise<ReadableStreamReadResult<T>>;
    releaseLock(): void;
  }
  
  // ReadableStreamReadResult interface
  interface ReadableStreamReadResult<T = any> {
    done: boolean;
    value: T;
  }
  
  // WritableStream interface
  interface WritableStream<W = any> {
    readonly locked: boolean;
    abort(reason?: any): Promise<void>;
    close(): Promise<void>;
    getWriter(): WritableStreamDefaultWriter<W>;
  }
  
  // WritableStreamDefaultWriter interface
  interface WritableStreamDefaultWriter<W = any> {
    readonly closed: Promise<void>;
    readonly desiredSize: number | null;
    readonly ready: Promise<void>;
    abort(reason?: any): Promise<void>;
    close(): Promise<void>;
    releaseLock(): void;
    write(chunk: W): Promise<void>;
  }
  
  // TransformStream interface
  interface TransformStream<I = any, O = any> {
    readonly readable: ReadableStream<O>;
    readonly writable: WritableStream<I>;
  }
  
  // ByteLengthQueuingStrategy interface
  interface ByteLengthQueuingStrategy {
    readonly highWaterMark: number;
    size(chunk: ArrayBufferView): number;
  }
  
  // CountQueuingStrategy interface
  interface CountQueuingStrategy {
    readonly highWaterMark: number;
    size(): number;
  }
  
  // Request types
  type RequestCache = 'default' | 'no-store' | 'reload' | 'no-cache' | 'force-cache' | 'only-if-cached';
  type RequestCredentials = 'omit' | 'same-origin' | 'include';
  type RequestDestination = '' | 'audio' | 'audioworklet' | 'document' | 'embed' | 'font' | 'image' | 'manifest' | 'object' | 'paintworklet' | 'report' | 'script' | 'sharedworker' | 'style' | 'track' | 'video' | 'worker' | 'xslt';
  type RequestMode = 'navigate' | 'same-origin' | 'no-cors' | 'cors';
  type RequestRedirect = 'follow' | 'error' | 'manual';
  type ReferrerPolicy = '' | 'no-referrer' | 'no-referrer-when-downgrade' | 'same-origin' | 'origin' | 'strict-origin' | 'origin-when-cross-origin' | 'strict-origin-when-cross-origin' | 'unsafe-url';
  
  // Response types
  type ResponseType = 'basic' | 'cors' | 'default' | 'error' | 'opaque' | 'opaqueredirect';
  
  // Global constructors
  var Request: {
    prototype: Request;
    new(input: RequestInfo, init?: RequestInit): Request;
  };
  
  var Response: {
    prototype: Response;
    new(body?: BodyInit, init?: ResponseInit): Response;
    error(): Response;
    redirect(url: string, status?: number): Response;
  };
  
  var Headers: {
    prototype: Headers;
    new(init?: HeadersInit): Headers;
  };
  
  var FormData: {
    prototype: FormData;
    new(): FormData;
  };
  
  var Blob: {
    prototype: Blob;
    new(blobParts?: BlobPart[], options?: BlobPropertyBag): Blob;
  };
  
  var File: {
    prototype: File;
    new(fileBits: BlobPart[], fileName: string, options?: FilePropertyBag): File;
  };
  
  var AbortController: {
    prototype: AbortController;
    new(): AbortController;
  };
  
  var ReadableStream: {
    prototype: ReadableStream;
    new<T = any>(source?: UnderlyingSource<T>, strategy?: QueuingStrategy<T>): ReadableStream<T>;
  };
  
  var WritableStream: {
    prototype: WritableStream;
    new<W = any>(sink?: UnderlyingSink<W>, strategy?: QueuingStrategy<W>): WritableStream<W>;
  };
  
  var TransformStream: {
    prototype: TransformStream;
    new<I = any, O = any>(transformer?: Transformer<I, O>, writableStrategy?: QueuingStrategy<I>, readableStrategy?: QueuingStrategy<O>): TransformStream<I, O>;
  };
  
  // Additional types
  type BodyInit = ArrayBuffer | ArrayBufferView | string | Blob | FormData | ReadableStream;
  type HeadersInit = Headers | string[][] | Record<string, string>;
  type BlobPart = ArrayBuffer | ArrayBufferView | Blob | string;
  type RequestInfo = Request | string;
  
  interface RequestInit {
    method?: string;
    headers?: HeadersInit;
    body?: BodyInit;
    referrer?: string;
    referrerPolicy?: ReferrerPolicy;
    mode?: RequestMode;
    credentials?: RequestCredentials;
    cache?: RequestCache;
    redirect?: RequestRedirect;
    integrity?: string;
    keepalive?: boolean;
    signal?: AbortSignal;
    window?: null;
  }
  
  interface ResponseInit {
    status?: number;
    statusText?: string;
    headers?: HeadersInit;
  }
  
  interface BlobPropertyBag {
    type?: string;
    endings?: 'transparent' | 'native';
  }
  
  interface FilePropertyBag extends BlobPropertyBag {
    lastModified?: number;
  }
  
  interface UnderlyingSource<T = any> {
    start?: (controller: ReadableStreamDefaultController<T>) => void | Promise<void>;
    pull?: (controller: ReadableStreamDefaultController<T>) => void | Promise<void>;
    cancel?: (reason?: any) => void | Promise<void>;
    type?: 'bytes';
    autoAllocateChunkSize?: number;
  }
  
  interface UnderlyingSink<W = any> {
    start?: (controller: WritableStreamDefaultController) => void | Promise<void>;
    write?: (chunk: W, controller: WritableStreamDefaultController) => void | Promise<void>;
    close?: (controller: WritableStreamDefaultController) => void | Promise<void>;
    abort?: (reason?: any) => void | Promise<void>;
    type?: 'bytes';
  }
  
  interface Transformer<I = any, O = any> {
    start?: (controller: TransformStreamDefaultController<O>) => void | Promise<void>;
    transform?: (chunk: I, controller: TransformStreamDefaultController<O>) => void | Promise<void>;
    flush?: (controller: TransformStreamDefaultController<O>) => void | Promise<void>;
  }
  
  interface QueuingStrategy<T = any> {
    highWaterMark?: number;
    size?: (chunk: T) => number;
  }
  
  interface ReadableStreamDefaultController<T = any> {
    readonly desiredSize: number | null;
    close(): void;
    enqueue(chunk: T): void;
    error(error?: any): void;
  }
  
  interface WritableStreamDefaultController {
    error(error?: any): void;
  }
  
  interface TransformStreamDefaultController<O = any> {
    readonly desiredSize: number | null;
    enqueue(chunk: O): void;
    error(error?: any): void;
    terminate(): void;
  }
}

export {};
