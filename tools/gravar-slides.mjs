/* =========================================================
   Grava em vídeo as demonstrações animadas dos slides e o jogo de exemplo.
   Os vídeos aparecem quando o JavaScript está bloqueado (como na rede do SENAI):
   no lugar da demonstração ao vivo, o slide mostra o vídeo dela rodando sozinha.

   Uso:
     node tools/gravar-slides.mjs                 → todos os slides da lista + o jogo
     node tools/gravar-slides.mjs translate chatbot   → só esses
     node tools/gravar-slides.mjs jogo            → só o jogo (assets/video/jogo.mp4)

   Precisa de Playwright (npm i -D playwright) e ffmpeg.
   O relógio da página é trocado por um relógio virtual (também os setTimeout):
   cada quadro anda exatamente 1/FPS s, por mais lento que o computador seja.
   ========================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(import.meta.url);
const { chromium } = req('playwright');

// slide → segundos de gravação (o tempo da animação automática dele)
const SLIDES = {
  whatis: 10, pipeline: 16, neuron: 8, train: 14, translate: 14, assistant: 16, chatbot: 16, generate: 14,
  summary: 10, prompt: 10, agent: 18, excel: 18, terminal: 16, skill: 14, asheet: 18, aflow: 20,
  video: 14, vflow: 16, vlevels: 16
};
const FPS = 24, W = 1440, H = 900;
const pedidos = process.argv.slice(2);
const fazerJogo = !pedidos.length || pedidos.includes('jogo');
const ids = pedidos.length ? pedidos.filter(p => p in SLIDES) : Object.keys(SLIDES);
const OUT = path.join(ROOT, 'assets/video/slides');
fs.mkdirSync(OUT, { recursive: true });

/* ---------- servidor local ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  let f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${srv.address().port}/`;

/* ---------- relógio virtual, com setTimeout e setInterval ---------- */
const CLOCK = `(() => {
  let now = 0, id = 0, tid = 0; const q = [], timers = new Map();
  performance.now = () => now;
  const d0 = Date.now(); Date.now = () => d0 + now;
  window.requestAnimationFrame = cb => { q.push([++id, cb]); return id; };
  window.cancelAnimationFrame = i => { const k = q.findIndex(x => x[0] === i); if (k >= 0) q.splice(k, 1); };
  window.setTimeout = (cb, ms, ...a) => { const i = ++tid; timers.set(i, { t: now + Math.max(0, +ms || 0), cb, a }); return i; };
  window.setInterval = (cb, ms, ...a) => { const i = ++tid; const iv = Math.max(4, +ms || 4); timers.set(i, { t: now + iv, cb, a, iv }); return i; };
  window.clearTimeout = window.clearInterval = i => timers.delete(i);
  Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
  window.__step = ms => {
    const end = now + ms;
    for (let guard = 0; guard < 2000; guard++) {          // dispara os timers na ordem, dentro deste quadro
      let next = null;
      for (const [k, t] of timers) if (t.t <= end && (!next || t.t < next[1].t)) next = [k, t];
      if (!next) break;
      const [k, t] = next; now = Math.max(now, t.t);
      if (t.iv) t.t += t.iv; else timers.delete(k);
      try { typeof t.cb === 'function' ? t.cb(...t.a) : 0; } catch (e) { console.error(e); }
    }
    now = end;
    for (const a of document.getAnimations()) { try { if (a.playState === 'running') a.pause(); if (a.playState !== 'finished') a.currentTime = (a.currentTime || 0) + ms; } catch {} }
    const run = q.splice(0); for (const [, cb] of run) { try { cb(now); } catch (e) { console.error(e); } }
  };
})();`;

const ff = (...a) => new Promise((res, rej) => { const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' }); p.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))); });
function encoder(file, crf) {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => p.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg saiu com ' + c))));
  return { write: buf => new Promise(r => p.stdin.write(buf) ? r() : p.stdin.once('drain', r)), end: () => { p.stdin.end(); return done; } };
}

// sem placa de vídeo simulada: os slides são 2D, e o vidro fosco dos cartões fica ~30× mais rápido de fotografar
const browser = await chromium.launch({ args: ['--disable-gpu'] });
async function gravar(page, file, segundos, clip, crf, poster) {
  const enc = encoder(file, crf), n = Math.round(segundos * FPS);
  for (let i = 0; i < n; i++) {
    await page.evaluate(ms => window.__step(ms), 1000 / FPS);
    await enc.write(await page.screenshot({ type: 'jpeg', quality: 92, clip, timeout: 0 }));
  }
  await enc.end();
  await ff('-ss', String(poster), '-i', file, '-frames:v', '1', '-q:v', '4', file.replace(/\.mp4$/, '.jpg'));
  console.log(`  pronto: ${path.relative(ROOT, file)} (${(fs.statSync(file).size / 1e6).toFixed(2)} MB)`);
}

/* ---------- slides ---------- */
if (ids.length) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.addInitScript(CLOCK);
  page.on('pageerror', e => console.error('erro na página:', e.message));
  await page.goto(BASE, { waitUntil: 'load' });
  const ordem = await page.evaluate(() => [...document.querySelectorAll('.slide')].map(s => s.dataset.id || ''));
  for (const id of ids) {
    const idx = ordem.indexOf(id);
    if (idx < 0) { console.error(`slide "${id}" não encontrado`); continue; }
    await page.goto(`${BASE}?gravando=${id}#${idx + 1}`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('.slide.active'), null, { timeout: 60000, polling: 250 });
    // só o slide: sem o balão do mascote e sem a barra de baixo
    await page.addStyleTag({ content: '.bubble,#mascot-bubble,.toast{display:none!important}' });
    for (let i = 0; i < 6; i++) await page.evaluate(() => window.__step(50));        // a página assenta (fontes, fit)
    const clip = await page.evaluate(() => { const r = document.querySelector('.slide.active').getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) }; });
    console.log(`${id} (slide ${idx + 1}): ${SLIDES[id]} s`);
    await gravar(page, path.join(OUT, `${id}.mp4`), SLIDES[id], clip, 30, Math.max(0.5, SLIDES[id] - 1));
  }
  await page.close();
}

/* ---------- o jogo de exemplo, jogando sozinho ---------- */
if (fazerJogo) {
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
  await page.addInitScript(CLOCK);
  page.on('pageerror', e => console.error('erro no jogo:', e.message));
  await page.addInitScript(() => { Math.random = (() => { let s = 20261202; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })(); });   // sempre o mesmo jogo
  await page.goto(`${BASE}jogo/?demo`, { waitUntil: 'load' });
  console.log('jogo: 16 s');
  await gravar(page, path.join(ROOT, 'assets/video/jogo.mp4'), 16, undefined, 26, 9);
  await page.close();
}

await browser.close();
srv.close();
