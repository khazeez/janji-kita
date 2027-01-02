// Peramban tanpa jendela lewat CDP. import { buka } from './layar.mjs'
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const EXE = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
export const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
export async function buka({ lebar = 1366, tinggi = 800, hp = false, skala = 1 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'layar-'));
  const p = spawn(EXE, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', ...(process.env.BAR ? [] : ['--hide-scrollbars']), '--disable-gpu', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((ok, no) => { let t = ''; p.stderr.on('data', (d) => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); p.on('exit', () => no(new Error('browser mati ' + t))); setTimeout(() => no(new Error('browser lambat')), 20000); });
  const sok = new WebSocket(ws); await new Promise((r) => sok.addEventListener('open', r));
  let n = 0; const antre = new Map(); const galat = [];
  sok.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id) { const a = antre.get(d.id); antre.delete(d.id); d.error ? a.no(new Error(d.error.message)) : a.ok(d.result); }
    else if (d.method === 'Runtime.exceptionThrown') galat.push(d.params.exceptionDetails.exception?.description?.slice(0, 300) || d.params.exceptionDetails.text);
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') galat.push(d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 400)); });
  const kirim = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++n; antre.set(id, { ok, no }); sok.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await kirim('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await kirim('Target.attachToTarget', { targetId, flatten: true });
  const c = (m, a) => kirim(m, a, sessionId);
  await Promise.all([c('Page.enable'), c('Runtime.enable'), c('Network.enable')]);
  const ukur = (l, t, h = hp, s = skala) => c('Emulation.setDeviceMetricsOverride', { width: l, height: t, deviceScaleFactor: s, mobile: h });
  await ukur(lebar, tinggi); if (hp) await c('Emulation.setTouchEmulationEnabled', { enabled: true });
  const js = async (kode) => { const r = await c('Runtime.evaluate', { expression: kode, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const sampai = async (kode, ms = 20000) => { const a = Date.now(); while (Date.now() - a < ms) { try { const v = await js(kode); if (v) return v; } catch {} await tunggu(150); } throw new Error('tidak muncul: ' + kode); };
  const tikus = (type, x, y, lain = {}) => c('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...lain });
  const klikDi = async (x, y, kali = 1, lain = {}) => { await c('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); for (let i = 1; i <= kali; i++) { await tikus('mousePressed', x, y, { clickCount: i, ...lain }); await tikus('mouseReleased', x, y, { clickCount: i, ...lain }); } await tunggu(120); };
  const kotak = (sel) => js(`(()=>{const s=${JSON.stringify(sel)};const e=s.startsWith('=')?[...document.querySelectorAll('button,a,[role=button],label,option,summary')].find(b=>b.offsetParent!==null&&(b.getAttribute('aria-label')===s.slice(1)||b.textContent.trim()===s.slice(1))):document.querySelector(s);if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,l:r.width,t:r.height,kiri:r.left,atas:r.top}})()`);
  const klik = async (sel, kali) => { const r = await kotak(sel); if (!r) throw new Error('tidak ada: ' + sel); await klikDi(r.x, r.y, kali); return r; };
  const seret = async (x, y, x2, y2, lain = {}) => { await c('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await tikus('mousePressed', x, y, lain); for (let i = 1; i <= 8; i++) { await tikus('mouseMoved', x + (x2 - x) * i / 8, y + (y2 - y) * i / 8, lain); await tunggu(16); } await tikus('mouseReleased', x2, y2, lain); await tunggu(150); };
  const tekan = async (key, mod = 0) => { const kode = key.length === 1 ? `Key${key.toUpperCase()}` : key; const vk = key.length === 1 ? key.toUpperCase().charCodeAt(0) : { Delete: 46, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Backspace: 8, Tab: 9 }[key]; for (const type of ['keyDown', 'keyUp']) await c('Input.dispatchKeyEvent', { type, key, code: kode, modifiers: mod, windowsVirtualKeyCode: vk, ...(type === 'keyDown' && key === 'Enter' && { text: '\r' }) }); await tunggu(120); };
  const ketik = (text) => c('Input.insertText', { text });
  const pergi = async (url, siap = 'document.readyState==="complete"') => { await c('Page.navigate', { url }); await tunggu(300); await sampai(siap, 30000); };
  const foto = async (nama, penuh = false) => { const r = await c('Page.captureScreenshot', { format: 'png', ...(penuh && { captureBeyondViewport: true, clip: { x: 0, y: 0, ...(await js('({width:innerWidth,height:Math.min(document.documentElement.scrollHeight,9000)})')), scale: penuh === true ? 1 : penuh } }) }); writeFileSync(nama, Buffer.from(r.data, 'base64')); };
  const tutup = async () => { try { await kirim('Browser.close'); } catch {} p.kill(); await tunggu(300); try { rmSync(dir, { recursive: true, force: true }); } catch {} };
  return { c, js, sampai, klik, klikDi, kotak, seret, tekan, ketik, pergi, foto, ukur, tutup, galat };
}
