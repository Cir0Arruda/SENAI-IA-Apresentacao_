/* =========================================================
   A apresentação sem JavaScript (como na rede do SENAI)
   1) JavaScript desligado no navegador (<noscript>)
   2) Só os arquivos .js bloqueados (filtro de rede): o script de reserva liga o mesmo modo
   Em ambos: slides empilhados, cada demonstração animada vira um vídeo que toca sozinho,
   o quiz abre as respostas com um clique e nenhum slide fica com a área vazia.

   Rodar:   node tests/nojs.test.mjs
   Precisa do Puppeteer (npm i -D puppeteer) ou de PUPPETEER_PATH.
   ========================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(import.meta.url);
const tryReq = p => { try { return req(p); } catch { return null; } };
const puppeteer = tryReq('puppeteer') || (process.env.PUPPETEER_PATH && tryReq(process.env.PUPPETEER_PATH));
if (!puppeteer) { console.error('Puppeteer não encontrado. Instale com "npm i -D puppeteer" ou defina PUPPETEER_PATH.'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp4': 'video/mp4' };
const server = http.createServer((rq, rs) => {
  const url = decodeURIComponent(rq.url.split('?')[0]);
  let file = path.join(ROOT, url === '/' ? 'index.html' : url);
  if (file.startsWith(ROOT) && fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { rs.writeHead(404); rs.end(); return; }
  const st = fs.statSync(file), m = /bytes=(\d+)-(\d*)/.exec(rq.headers.range || '');
  if (m) { const a = +m[1], b = m[2] ? +m[2] : st.size - 1; rs.writeHead(206, { 'Content-Type': MIME[path.extname(file)], 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 }); fs.createReadStream(file, { start: a, end: b }).pipe(rs); return; }
  rs.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': st.size });
  fs.createReadStream(file).pipe(rs);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const results = [];
let group = '';
const check = (name, ok, detail = '') => { results.push({ name: `[${group}] ${name}`, ok: !!ok, detail }); console.log(`${ok ? '  ✔' : '  ✘'} ${name}${detail ? `  (${detail})` : ''}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// os arquivos de vídeo citados no index.html existem
group = 'Arquivos'; console.log(`\n${group}`);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const vids = [...html.matchAll(/class="nojs-vid" src="([^"]+)" poster="([^"]+)"/g)];
const missing = vids.flatMap(([, v, p]) => [v, p]).filter(f => !fs.existsSync(path.join(ROOT, f)));
check('Cada demonstração animada tem vídeo e capa', vids.length >= 19 && missing.length === 0, missing.length ? missing.join(', ') : `${vids.length} vídeos`);
const big = vids.filter(([, v]) => fs.existsSync(path.join(ROOT, v)) && fs.statSync(path.join(ROOT, v)).size > 3e6).map(([, v]) => v);
check('Vídeos leves para a rede da escola (até 3 MB cada)', big.length === 0, big.join(', '));
check('Jogo de exemplo publicado em jogo/index.html, com vídeo', fs.existsSync(path.join(ROOT, 'jogo/index.html')) && fs.existsSync(path.join(ROOT, 'assets/video/jogo.mp4')));

const browser = await puppeteer.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
async function inspect(page) {
  return page.evaluate(() => {
    const slides = [...document.querySelectorAll('.slide')];
    const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 50 && r.height > 50 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
    const withVid = slides.filter(s => s.hasAttribute('data-vid'));
    const vidOk = withVid.filter(s => { const v = s.querySelector('video.nojs-vid'); return v && vis(v); }).length;
    const wrapHidden = withVid.every(s => getComputedStyle(s.querySelector('.wrap')).display === 'none');
    const shown = slides.filter(vis).length;
    const quiz = [...document.querySelectorAll('.quiz-static details')].filter(vis).length;
    return { total: slides.length, shown, withVid: withVid.length, vidOk, wrapHidden, quiz, hero: !!document.querySelector('.nojs-hero video') && vis(document.querySelector('.nojs-hero')) };
  });
}
async function playing(page) {
  // o vídeo de um slide do meio (o de prompts) anda sozinho
  await page.evaluate(() => document.querySelector('.slide[data-id="prompt"] video.nojs-vid').scrollIntoView());
  await sleep(1500);
  const t0 = await page.evaluate(() => document.querySelector('.slide[data-id="prompt"] video.nojs-vid').currentTime);
  await sleep(2500);
  const t1 = await page.evaluate(() => document.querySelector('.slide[data-id="prompt"] video.nojs-vid').currentTime);
  return { t0, t1 };
}

for (const mode of ['noscript', 'js-bloqueado']) {
  group = mode === 'noscript' ? 'JavaScript desligado' : 'Só os arquivos .js bloqueados';
  console.log(`\n${group}`);
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  const jsLoaded = [];
  if (mode === 'noscript') await page.setJavaScriptEnabled(false);
  else {
    await page.setRequestInterception(true);
    page.on('request', r => { if (/\.m?js(\?|$)/.test(r.url())) { jsLoaded.push(r.url()); r.abort(); } else r.continue(); });
  }
  await page.goto(BASE, { waitUntil: 'load', timeout: 60000 });
  await sleep(2000);
  const s = await inspect(page);
  check('Todos os slides aparecem, um embaixo do outro', s.shown === s.total && s.total >= 34, `${s.shown} de ${s.total}`);
  check('Abertura: a galáxia passa como vídeo', s.hero);
  check('Cada demonstração animada aparece como vídeo', s.vidOk === s.withVid && s.withVid >= 19, `${s.vidOk} de ${s.withVid}`);
  check('A demonstração ao vivo (vazia sem JavaScript) fica escondida', s.wrapHidden);
  check('Quiz: as 6 perguntas abrem a resposta com um clique', s.quiz === 6, `${s.quiz}`);
  const p = await playing(page);
  check('Os vídeos tocam sozinhos', p.t1 > p.t0 + 1, `${p.t0.toFixed(1)} s → ${p.t1.toFixed(1)} s`);
  const cls = await page.evaluate(() => document.documentElement.className);
  if (mode !== 'noscript') check('O script de reserva ligou o modo sem JavaScript', /\bnojs\b/.test(cls) && jsLoaded.length > 0, `${cls} · ${jsLoaded.length} arquivos .js bloqueados`);
  await page.close();
}

await browser.close(); server.close();
const passed = results.filter(r => r.ok).length;
console.log(`\n${passed}/${results.length} verificações passaram.`);
if (passed < results.length) for (const r of results.filter(r => !r.ok)) console.log(`  - ${r.name} ${r.detail}`);
process.exit(passed === results.length ? 0 : 1);
