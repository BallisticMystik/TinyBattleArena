declare global {
// Runtime-provided by OOAPI bridge <script>. This is type-only.
const ooAPI: {
OOAPIBridgeClient: new (iframe: HTMLIFrameElement) => {
getAssets(): Promise<Array<any>>;
exportAsset(assetId: string): Promise<string>; // data URL (base64)
};
OrdinalType: Record<string, any>; // .SPRITE available at runtime
};
interface Window { ooAPI?: typeof ooAPI; }
}
export {};


// ------------------------------- Data shapes -------------------------------
type SpriteMeta = { rows: number; cells: number };
type SpriteAsset = { id: string; type: any; data: SpriteMeta };
type SpriteCacheEntry = { bitmap: HTMLImageElement | ImageBitmap; data: SpriteMeta };


// ------------------------------- State -------------------------------------
const spriteCache = new Map<string, SpriteCacheEntry>();
let isPresetLoading = true;
let currentBitmap: HTMLImageElement | ImageBitmap | null = null;
let currentMeta: SpriteMeta | null = null;
let currentFrame = 0; let playing = false; let fps = 6; let rafId: number | null = null; let lastAdvance = 0;


// ------------------------------- DOM refs (guarded) -------------------------
const loadButton = document.getElementById('loadButton') as HTMLButtonElement | null;
const inscriptionInput = document.getElementById('inscriptionId') as HTMLInputElement | null;
const errorBox = document.getElementById('errorMessage') as HTMLDivElement | null;
const canvas = document.getElementById('spriteCanvas') as HTMLCanvasElement | null;
const ctx = canvas?.getContext('2d') ?? null; if (ctx) ctx.imageSmoothingEnabled = false;
const dimPill = document.getElementById('dim') as HTMLElement | null;
const gridPill = document.getElementById('grid') as HTMLElement | null;
const frameInfoPill = document.getElementById('frameInfo') as HTMLElement | null;
const presetButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.preset-button'));
const frameSlider = document.getElementById('frameSlider') as HTMLInputElement | null;
const prevBtn = document.getElementById('prevFrame') as HTMLButtonElement | null;
const nextBtn = document.getElementById('nextFrame') as HTMLButtonElement | null;
const togglePlayBtn = document.getElementById('togglePlay') as HTMLButtonElement | null;
const fpsInput = document.getElementById('fpsInput') as HTMLInputElement | null;


// Early-exit if this page does not host the loader UI
const requiredIds = ['loadButton','inscriptionId','errorMessage','spriteCanvas','dim','grid','frameInfo','frameSlider','prevFrame','nextFrame','togglePlay','fpsInput'];
const isLoaderPage = requiredIds.every(id => !!document.getElementById(id));