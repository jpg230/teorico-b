// Captura una página local con Edge sin ventana. Uso: node tools/captura.mjs pagina.html salida.png [ancho] [alto]
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os'; import { pathToFileURL } from 'node:url';
const [, , pag, sal, an = 1400, al = 1100] = process.argv;
try { fs.rmSync(sal, { force: true }); } catch { /* nada */ }
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((f) => fs.existsSync(f));
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-cap-'));
spawnSync(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${perfil}`, `--window-size=${an},${al}`, `--screenshot=${path.resolve(sal)}`, pathToFileURL(path.resolve(pag)).href], { timeout: 40000 });
for (let i = 0; i < 40 && !fs.existsSync(sal); i++) await new Promise((r) => setTimeout(r, 250)); // Edge puede terminar de escribir después de devolver el control
await new Promise((r) => setTimeout(r, 500)); try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5 }); } catch { /* lo limpia el sistema */ }
console.log(fs.existsSync(sal) ? "ok " + sal : "sin captura");
