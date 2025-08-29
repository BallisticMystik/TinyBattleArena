// ============================================
// File: server/app.ts (Hono + Bun) — adjusted
// ============================================
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import ordinalsRouter from './routes/ordinals';
import battleRouter from './routes/battle';

const app = new Hono();

// ---------- Middleware ----------
app.use('*', cors() as any);
app.use('*', logger() as any);
app.use('*', prettyJSON() as any);
app.use('*', async (c, next) => {
  const requestId = crypto.randomUUID();
  c.set('requestId', requestId);
  c.header('X-Request-ID', requestId);
  await next();
});

// ---------- Health ----------
app.get('/health', (c) => c.json({
  status: 'ok',
  timestamp: new Date().toISOString(),
  uptime: process.uptime(),
  requestId: c.get('requestId')
}));

// ---------- Version ----------
app.get('/version', (c) => c.json({
  version: '0.1.0',
  name: 'TinyBattleArenaPro',
  requestId: c.get('requestId')
}));

// ---------- Config ----------
app.get('/config', (c) => c.json({
  version: '0.1.0',
  environment: process.env.NODE_ENV || 'development',
  ordinalsApiBase: process.env.ORDINALS_API_BASE || 'https://api.openordinal.com',
  features: ['battle-engine', 'ordinals-integration', 'real-time-combat'],
  requestId: c.get('requestId')
}));

// ---------- Routers ----------
app.route('/ordinals', ordinalsRouter);
app.route('/battle', battleRouter);

// ---------- Serve Phaser game (no OOAPI bridge here to avoid duplicate loads) ----------
app.get('/game', async (c) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TinyBattleArenaPro - Viking Battle Game</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: Arial, sans-serif; background:#000; color:#fff; overflow:hidden; height:100vh; display:flex; align-items:center; justify-content:center; }
    #game-container { position:relative; width:800px; height:600px; border:3px solid #8B4513; border-radius:10px; background:#000; box-shadow:0 0 20px rgba(0,0,0,0.5); overflow:hidden; }
    #game-canvas { display:block; width:100%; height:100%; }
    .loading { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); font-size:24px; font-weight:bold; text-shadow:2px 2px 4px rgba(0,0,0,.7); }
    .game-title { position:absolute; top:20px; left:50%; transform:translateX(-50%); font-size:28px; font-weight:bold; text-shadow:2px 2px 4px rgba(0,0,0,.8); z-index:10; }
    .status-bar { position:absolute; bottom:20px; left:50%; transform:translateX(-50%); background:rgba(0,0,0,.7); padding:10px 20px; border-radius:20px; font-size:14px; z-index:10; }
  </style>
  <!-- Phaser is only loaded on this page to avoid double-loading -->
  <script src="https://cdn.jsdelivr.net/npm/phaser@3.70.0/dist/phaser.min.js"></script>
</head>
<body>
  <div id="game-container">
    <div class="game-title">TinyBattleArenaPro</div>
    <div class="loading">Loading Viking Battle Arena...</div>
    <canvas id="game-canvas"></canvas>
    <div class="status-bar"><span id="status-text">Initializing...</span></div>
  </div>
  <script>
    document.addEventListener('DOMContentLoaded', function() {
      const statusText = document.getElementById('status-text');
      statusText.textContent = 'Connecting to server...';
      fetch('/health').then(r => r.json()).then(() => {
        statusText.textContent = 'Server connected - Loading game assets...';
        // Initialize Phaser game
        const config = {
          type: Phaser.AUTO,
          canvas: document.getElementById('game-canvas'),
          width: 800,
          height: 600,
          backgroundColor: '#2F4F2F',
          physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
          scene: {
            preload() {
              this.load.image('background', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
            },
            create() {
              this.add.rectangle(400, 300, 800, 600, 0x2F4F2F);
              this.add.text(400, 100, 'TinyBattleArenaPro', { fontSize: '32px', color: '#fff' }).setOrigin(0.5);
              this.add.text(400, 250, 'Viking Battle Arena', { fontSize: '24px', color: '#fff' }).setOrigin(0.5);
              this.add.text(400, 300, 'Coming Soon...', { fontSize: '18px', color: '#ccc' }).setOrigin(0.5);
              this.add.text(400, 400, 'Server: Connected', { fontSize: '16px', color: '#90EE90' }).setOrigin(0.5);
              this.add.text(400, 430, 'Battle Engine: Ready', { fontSize: '16px', color: '#90EE90' }).setOrigin(0.5);
              this.add.text(400, 460, 'Ordinals API: Optional', { fontSize: '16px', color: '#90EE90' }).setOrigin(0.5);
            },
            update() {}
          }
        };
        new Phaser.Game(config);
      }).catch(() => {
        statusText.textContent = 'Error: Cannot connect to server';
      });
    });
  </script>
</body>
</html>`;

  return new Response(html, { headers: { 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' } });
});

// ---------- Intro/front page (loads Phaser dynamically; no duplicate tag in HTML) ----------
app.get('/', (c) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TinyBattleArenaPro</title>
  <style>
    @font-face { font-family: 'doomed-regular'; src: url('/doomed_2/doomed-regular.ttf') format('truetype'); font-weight: normal; font-style: normal; }
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'doomed-regular', monospace; background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); color:#fff; overflow:hidden; height:100vh; line-height:1.5; }
    .intro-screen { position:relative; width:100vw; height:100vh; background-image:url('/images/intro.png'); background-size:cover; background-position:center; display:flex; align-items:center; justify-content:center; }
    .intro-screen::before { content:''; position:absolute; inset:0; background: linear-gradient(135deg, rgba(15,23,42,.8) 0%, rgba(26,26,46,.7) 50%, rgba(22,33,62,.8) 100%); z-index:1; }
    .intro-content { position:relative; z-index:2; text-align:center; max-width:600px; padding:40px; }
    .intro-title { font-size:48px; margin-bottom:20px; text-shadow:3px 3px 6px rgba(0,0,0,.8); text-transform:uppercase; letter-spacing:3px; background: linear-gradient(135deg,#FFD700 0%,#FFA500 50%,#FF8C00 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; animation: glow 2s ease-in-out infinite alternate; }
    @keyframes glow { from { filter: drop-shadow(0 0 10px rgba(255,215,0,.5)); } to { filter: drop-shadow(0 0 20px rgba(255,215,0,.8)); } }
    .intro-subtitle { font-size:20px; margin-bottom:20px; opacity:.9; text-transform:uppercase; letter-spacing:2px; }
    .intro-description { font-size:16px; margin-bottom:30px; opacity:.8; text-transform:uppercase; letter-spacing:1px; color:#B0B0B0; line-height:1.6; max-width:500px; margin-inline:auto; }
    .start-button { background: linear-gradient(45deg, #8B4513, #A0522D); border:3px solid #FFD700; color:#FFD700; padding:18px 36px; font-size:18px; border-radius:12px; cursor:pointer; text-transform:uppercase; letter-spacing:2px; transition:.3s; position:relative; overflow:hidden; }
    .start-button:disabled { opacity:.6; cursor:not-allowed; background: linear-gradient(45deg, #666, #888); border-color:#999; }
    .server-status { position:absolute; top:20px; left:50%; transform:translateX(-50%); z-index:3; }
    .status-indicator { background:rgba(0,0,0,.7); padding:8px 16px; border-radius:20px; font-size:14px; border:2px solid; }
    .status-indicator.checking { border-color:#FFA500; color:#FFA500; }
    .status-indicator.connected { border-color:#4CAF50; color:#4CAF50; }
    .status-indicator.error { border-color:#F44336; color:#F44336; }
    .game-container { position:relative; width:100vw; height:100vh; display:none; align-items:center; justify-content:center; }
    .game-title { position:absolute; top:20px; left:50%; transform:translateX(-50%); font-size:28px; font-weight:bold; text-shadow:2px 2px 4px rgba(0,0,0,.8); z-index:10; text-transform:uppercase; letter-spacing:1px; color:#FFD700; }
    .game-canvas { width:800px; height:600px; border:3px solid #8B4513; border-radius:10px; background:#2F4F2F; box-shadow:0 0 20px rgba(0,0,0,.5); overflow:hidden; }
    @media (max-width: 900px) { .intro-title{font-size:32px} .game-canvas{ width:90vw; height:60vh } }
    @media (max-width: 600px) { .intro-title{font-size:24px} .game-canvas{ width:95vw; height:50vh } }
  </style>
</head>
<body>
  <div id="intro-screen" class="intro-screen">
    <div class="intro-content">
      <div class="intro-title">TinyBattleArenaPro</div>
      <div class="intro-subtitle">Viking Battle Arena</div>
      <div class="intro-description">Enter the arena where legends are forged.</div>
      <button id="start-button" class="start-button" disabled>Connecting...</button>
    </div>
    <div class="server-status"><div id="status-indicator" class="status-indicator checking">🔄 Connecting to server...</div></div>
  </div>
  <div id="game-container" class="game-container">
    <div class="game-title">TinyBattleArenaPro</div>
    <div id="game-canvas" class="game-canvas"></div>
  </div>
  <script>
    async function checkServerHealth(){
      const startButton = document.getElementById('start-button');
      const statusIndicator = document.getElementById('status-indicator');
      try {
        await fetch('/health').then(r=>r.json());
        startButton.textContent = 'Enter Arena';
        startButton.disabled = false;
        statusIndicator.textContent = '✅ Server Connected';
        statusIndicator.className = 'status-indicator connected';
        return true;
      } catch(e) {
        startButton.textContent = 'Server Offline';
        startButton.disabled = true;
        statusIndicator.textContent = '❌ Server Offline';
        statusIndicator.className = 'status-indicator error';
        return false;
      }
    }
    function startGame(){
      const intro = document.getElementById('intro-screen');
      const game = document.getElementById('game-container');
      intro.style.display='none'; game.style.display='flex';
      // Load Phaser dynamically on this page only
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/phaser@3.70.0/dist/phaser.min.js';
      script.onload = () => {
        const config = {
          type: Phaser.AUTO, parent: 'game-canvas', width: 800, height: 600, backgroundColor: '#2F4F2F',
          physics: { default: 'arcade', arcade: { gravity:{y:0}, debug:false } },
          scene: { preload(){}, create(){ this.add.text(400,300,'Game Loaded',{fontSize:'22px', color:'#fff'}).setOrigin(0.5); }, update(){} }
        };
        new Phaser.Game(config);
      };
      document.head.appendChild(script);
    }
    document.addEventListener('DOMContentLoaded', () => {
      checkServerHealth();
      document.getElementById('start-button').addEventListener('click', startGame);
    });
  </script>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' } });
});

// ---------- Static: images ----------
app.get('/images/*', async (c) => {
  const rel = decodeURIComponent(c.req.path.replace('/images/', ''));
  const file = Bun.file(`images/${rel}`);
  if (!(await file.exists())) return c.json({ error: 'Image not found' }, 404);
  const ct = rel.endsWith('.png') ? 'image/png'
           : rel.endsWith('.jpg') || rel.endsWith('.jpeg') ? 'image/jpeg'
           : rel.endsWith('.gif') ? 'image/gif'
           : rel.endsWith('.webp') ? 'image/webp'
           : rel.endsWith('.mp4') ? 'video/mp4'
           : 'application/octet-stream';
  return new Response(file, { headers: { 'Content-Type': ct, 'Cache-Control': 'public, max-age=31536000' } });
});

// ---------- Static: js ----------
app.get('/js/*', async (c) => {
  const rel = c.req.path.replace('/js/', '');
  const file = Bun.file(`public/js/${rel}`);
  if (!(await file.exists())) return c.json({ error: 'JavaScript file not found' }, 404);
  return new Response(file, { headers: { 'Content-Type': 'application/javascript', 'Cache-Control': 'public, max-age=31536000' } });
});

// ---------- Static: ooapi dist (optional; client-side only) ----------
app.get('/ooapi/*', async (c) => {
  const rel = c.req.path.replace('/ooapi/', '');
  const file = Bun.file(`node_modules/@open-ordinal/api/dist/${rel}`);
  if (!(await file.exists())) return c.json({ error: 'OOAPI file not found' }, 404);
  return new Response(file, { headers: { 'Content-Type': 'application/javascript', 'Cache-Control': 'public, max-age=31536000' } });
});

// ---------- Static: fonts ----------
app.get('/doomed_2/*', async (c) => {
  const rel = c.req.path.replace('/doomed_2/', '');
  const file = Bun.file(`doomed_2/${rel}`);
  if (!(await file.exists())) return c.json({ error: 'Font not found' }, 404);
  return new Response(file, { headers: { 'Content-Type': 'font/ttf', 'Cache-Control': 'public, max-age=31536000' } });
});

// ---------- Errors ----------
app.onError((err, c) => {
  console.error('Error:', err);
  return c.json({ error: 'Internal server error', requestId: c.get('requestId') }, 500);
});
app.notFound((c) => c.json({ error: 'Not found', requestId: c.get('requestId') }, 404));

export default app;

