// Render the procedural alpine scene (in headless Chrome) and save it as pictures,
// so the TV only has to load one. One picture per sky:
//   overcast -> launcher/data/wallpaper.jpg (also used for rain and storms)
//   clear, partly, fog, snow, night -> launcher/data/scenes/<name>.jpg
//   node tools/render-wallpaper.mjs [name ...]     (no names: all of them)
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ALL = ['overcast', 'clear', 'partly', 'fog', 'snow', 'night'];
const moods = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
for (const m of moods) if (!ALL.includes(m)) { console.error(`unknown scene "${m}" (one of: ${ALL.join(', ')})`); process.exit(1); }
const outFor = (m) => m === 'overcast' ? join(root, 'launcher', 'data', 'wallpaper.jpg') : join(root, 'launcher', 'data', 'scenes', m + '.jpg');
mkdirSync(join(root, 'launcher', 'data', 'scenes'), { recursive: true });
const port = 9500 + Math.floor(Math.random() * 400);
const profile = mkdtempSync(join(tmpdir(), 'wall-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ws, id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
try {
  for (let i = 0; i < 50 && !ws; i++) {
    try {
      const t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page');
      if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); }
    } catch { await sleep(200); }
  }
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); } };
  for (const mood of moods) {
    const page = 'file://' + join(root, 'launcher', 'index.html') + '?scene=generate&mood=' + mood;
    await send('Page.navigate', { url: 'about:blank' });
    await send('Page.navigate', { url: page });
    const t0 = Date.now();
    let url = '';
    while (Date.now() - t0 < 120000) {   // a scene takes a few seconds to compute
      await sleep(1000);
      const r = await send('Runtime.evaluate', { expression: `(function(){var c=document.getElementById('scene');var p=c.getContext('2d').getImageData(960,300,1,1).data;return p[3]?c.toDataURL('image/jpeg',0.93):''})()`, returnByValue: true });
      url = r?.result?.value || '';
      if (url.length > 50000) break;
    }
    if (!url) throw new Error(mood + ': scene did not render');
    writeFileSync(outFor(mood), Buffer.from(url.split(',')[1], 'base64'));
    console.log(`wrote ${outFor(mood)} (${Math.round((url.length * 0.75) / 1024)} KB) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
} finally {
  chrome.kill(); await sleep(500); try { rmSync(profile, { recursive: true, force: true }); } catch {}
}
