// Captura varias páginas locales con un solo navegador. Uso: node tools/capturas.mjs ancho alto pagina.html=salida.png …
import { spawn } from 'node:child_process'; import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os'; import { pathToFileURL } from 'node:url';
const [, , an, al, ...pares] = process.argv, espera = (ms) => new Promise((r) => setTimeout(r, ms));
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((f) => fs.existsSync(f));
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-cap-')), tope = setTimeout(() => { console.log('tiempo agotado'); nav.kill(); process.exit(1); }, 60000);
const nav = spawn(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
let puerto; for (let i = 0; i < 80 && !puerto; i++) { await espera(200); try { puerto = fs.readFileSync(path.join(perfil, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* arrancando */ } }
const t = (await (await fetch(`http://127.0.0.1:${puerto}/json`)).json()).find((x) => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
let n = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d.result); pend.delete(d.id); } };
const cdp = (method, params = {}) => new Promise((r) => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
await cdp('Emulation.setDeviceMetricsOverride', { width: +an, height: +al, deviceScaleFactor: 1, mobile: false });
for (const p of pares) { const [pag, sal] = p.split('='); await cdp('Page.navigate', { url: pathToFileURL(path.resolve(pag)).href });
  for (let i = 0; i < 60; i++) { await espera(100); const r = await cdp('Runtime.evaluate', { expression: 'document.readyState==="complete"&&location.href.startsWith("file")&&[...document.images].every(i=>i.complete)', returnByValue: true }); if (r?.result?.value) break; }
  const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(sal, Buffer.from(r.data, 'base64')); console.log('ok', sal); }
clearTimeout(tope); await Promise.race([cdp('Browser.close'), espera(1500)]); process.exit(0);
