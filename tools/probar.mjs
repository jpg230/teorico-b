// Prueba automática de la app en Edge o Chrome sin interfaz, a 380 px y a 1280 px.
// Uso: node tools/probar.mjs [carpeta=.] [carpeta de capturas] [380|1280]     (sin ancho: los dos, uno tras otro)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { servir } from './servir.mjs';
import net from 'node:net';
// Un puerto libre en cada pasada: con uno fijo se podía acabar probando en un navegador olvidado, con una versión vieja de la app
const puertoLibre = () => new Promise((r) => { const x = net.createServer().listen(0, '127.0.0.1', () => { const { port } = x.address(); x.close(() => r(port)); }); });
const raiz = process.argv[2] || '.', capturas = process.argv[3];
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].find((p) => fs.existsSync(p));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const navs = [];
const cerrar = () => { for (const p of navs) { try { process.platform === 'win32' ? spawn('taskkill', ['/PID', String(p.pid), '/T', '/F'], { stdio: 'ignore' }) : p.kill(); } catch { /* ya cerrado */ } } };
const tope = setTimeout(() => { console.log('Tiempo agotado: la prueba se corta'); cerrar(); setTimeout(() => process.exit(1), 800); }, 200000);
async function probar(ancho, alto, puerto) {
  const res = []; let t0 = Date.now(); const ok = (n, v, d = '') => { res.push([v ? 'OK ' : 'MAL', n, d]); console.log(`${ancho} ${v ? 'OK ' : 'MAL'} ${n} (${((Date.now() - t0) / 1000).toFixed(1)} s)${d && (!v || d.length < 60) ? ' · ' + d : ''}`); t0 = Date.now(); };
  let srv = await servir(raiz, puerto);
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-')), pcdp = await puertoLibre();
  let cerrar = null;
  const nav = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${perfil}`, `--remote-debugging-port=${pcdp}`, `--window-size=${ancho},${alto}`, 'about:blank'], { stdio: 'ignore' }); navs.push(nav);
  try {
    let t; for (let i = 0; i < 60 && !t; i++) { await espera(250); try { t = (await (await fetch(`http://127.0.0.1:${pcdp}/json`)).json()).find((x) => x.type === 'page'); } catch { /* arrancando */ } }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
    let n = 0; const pend = new Map(), errores = [];
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errores.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errores.push(d.params.args.map((a) => a.value || a.description).join(' ')); };
    const cdp = (method, params = {}) => new Promise((r) => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
    const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression: `(async()=>{${e}})()`, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'error JS'); return r.result.result.value; };
    const hasta = async (cond, ms = 8000) => { const f = Date.now() + ms; while (Date.now() < f) { try { if (await js(`return !!(${cond})`)) return true; } catch { /* recarga en curso */ } await espera(60); } return false; };
    const ir = async (h, cond) => { await js(`document.querySelector('#vista').dataset.ruta='';location.hash=${JSON.stringify(h)};if(location.hash===${JSON.stringify(h)})dispatchEvent(new HashChangeEvent('hashchange'))`); return hasta(`document.querySelector('#vista').dataset.ruta===${JSON.stringify(h.split('?')[0])}&&(${cond || 'true'})`); };
    const pulsa = (txt, sel = 'button,a') => js(`const b=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(x=>x.offsetParent&&!x.disabled).find(x=>x.innerText.trim().startsWith(${JSON.stringify(txt)}));if(!b)return false;b.click();return true`);
    const tecla = async (key, code, vk) => { for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, ...(type === 'keyDown' && key === 'Enter' ? { text: '\r' } : {}) }); };
    const foto = async (f) => { if (!capturas) return; fs.mkdirSync(capturas, { recursive: true }); const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(capturas, `${ancho}-${f}.png`), Buffer.from(r.result.data, 'base64')); };
    const E = `JSON.parse(localStorage.getItem('teorico-b:progreso')||'{}')`;
    cerrar = () => Promise.race([cdp('Browser.close'), espera(2000)]);
    await cdp('Runtime.enable'); await cdp('Page.enable');
    await cdp('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: 1, mobile: ancho < 700 });
    const url = `http://127.0.0.1:${puerto}/`;
    await cdp('Page.navigate', { url });
    ok('Inicio carga', await hasta(`/Qué toca hoy/.test(document.querySelector('#vista').innerText)`)); await foto('inicio');
    ok('Navegación según ancho', await js(`const v=[...document.querySelectorAll('#nav a')].filter(a=>a.offsetParent).length;return ${ancho < 700 ? 'v>=4&&v<=6' : 'v>=9'}`));
    ok('Service worker activo', await hasta(`navigator.serviceWorker.controller`, 30000));
    const man = await cdp('Page.getInstallabilityErrors'); const im = (man.result.installabilityErrors || []).map((e) => e.errorId).filter((e) => e !== 'in-incognito'); ok('Instalable', !im.length, im.join(','));

    // Todas las pantallas sin desbordar a lo ancho
    const idx = await js(`return await (await fetch('data/indice.json')).json().then(x=>({apt:x.apartados.map(a=>a[0]),preg:x.preg.length,b:x.bloques.map(b=>b.n)}))`);
    const mal = [];
    for (const r of ['#/', '#/temario', '#/temario/b01', '#/buscar', '#/novedades', '#/practica', '#/simulacro', '#/fallos', '#/trampas', '#/senales', '#/senales/tarjetas', '#/estadisticas', '#/plan', '#/ajustes', '#/mas', '#/repasar', '#/resumen', '#/cifras', '#/comparar', '#/oficiales', '#/que-cae', '#/esenciales']) { await ir(r); await espera(120); if (await js(`return document.documentElement.scrollWidth>innerWidth+1`)) mal.push(r); if (['#/temario', '#/senales', '#/plan', '#/estadisticas', '#/ajustes', '#/practica'].includes(r)) await foto(r.replace(/\W/g, '')); }
    let vacios = 0;
    // Se pintan llamando a la vista: Chrome frena los cambios de dirección en ráfaga
    const lote = await js(`const mal=[];let v=0;const V=document.querySelector('#vista'),T=await import('./js/views/temario.js');for(const a of ${JSON.stringify(idx.apt)}){const c=document.createElement('div');V.replaceChildren(c);await T.render(c,[a]);if(!c.querySelector('.prosa'))v++;if(document.documentElement.scrollWidth>innerWidth+1||/no disponible|¿b\\d|\\[object|undefined/.test(V.textContent))mal.push(a)}return {mal,v}`);
    mal.push(...lote.mal); vacios = lote.v;
    ok(`${idx.apt.length} apartados y 22 pantallas sin desbordar`, !mal.length && !vacios, [...mal.slice(0, 12), vacios ? vacios + ' sin cargar' : ''].join(' '));

    // Lectura de un apartado y salto a sus preguntas
    await ir('#/temario/' + idx.apt[0], `document.querySelector('.prosa')`); await foto('apartado');
    await pulsa('Marcar como le'); ok('Marcar apartado como leído', await js(`return !!${E}.leidos?.['${idx.apt[0]}']||(await new Promise(r=>setTimeout(r,600)),!!${E}.leidos['${idx.apt[0]}'])`));
    await pulsa('Preguntas de este apartado'); ok('Salto a las preguntas del apartado', await hasta(`location.hash==='#/test'&&document.querySelectorAll('.opcion').length===3`));
    const banco = `const x=(await import('./js/data.js'));const t=JSON.parse(sessionStorage.getItem('teorico-b:test'));const q=(await x.preguntas([t.ids[t.i]]))[0];`;
    const responder = async (bien) => { const i = await js(`${banco}const k=${bien}?q.correcta:(q.correcta+1)%3;document.querySelectorAll('.opcion')[k].click();return q.id`); await hasta(`document.querySelector('.explica')`); return i; };
    const terminar = async (bien) => { const ids = []; for (let k = 0; k < 25; k++) { if (await js(`return !!document.querySelector('.resultado')`)) break; ids.push(await responder(bien)); if (k === 0) await foto(bien ? 'acierto' : 'fallo'); await js(`document.querySelector('#sig').click()`); await espera(30); } return ids; };
    const fallada = await responder(false); ok('Corrección inmediata con motivo de cada opción', await js(`return document.querySelectorAll('.porque').length===2&&document.querySelector('.opcion.correcta')&&document.querySelector('.explica').innerText.length>30`));
    ok('La fallada entra en el banco', await js(`await new Promise(r=>setTimeout(r,500));return !!${E}.fallos['${fallada}']`));
    await pulsa('Ver en el temario'); ok('Enlace de la explicación al temario', await hasta(`document.querySelector('.modal .prosa')`)); await tecla('Escape', 'Escape', 27); await hasta(`!document.querySelector('.modal-fondo')`);
    await js(`document.querySelector('#sig').click()`);

    // Recarga a medias: el test continúa y el progreso sigue
    await espera(500); await cdp('Page.reload'); ok('Persistencia tras recargar', await hasta(`document.querySelectorAll('.opcion').length===3||document.querySelector('.resultado')`) && await js(`return !!${E}.fallos['${fallada}']`));
    await js(`sessionStorage.removeItem('teorico-b:test');location.hash='#/';location.reload()`); await espera(300); await hasta(`/Qué toca hoy/.test(document.querySelector('#vista').innerText)`);

    // Test por tema con teclado
    await ir('#/practica'); await js(`const d=document.querySelectorAll('details.pleg')[3];d.open=true`); await pulsa('Test de todo el bloque', 'details[open] button');
    ok('Test por tema de 10', await hasta(`location.hash==='#/test'&&/de 10/.test(document.querySelector('.test-cab').innerText)`));
    await tecla('b', 'KeyB', 66); const tk = await hasta(`document.querySelector('.explica')`, 2000); await tecla('Enter', 'Enter', 13); ok('Atajos de teclado', tk && await hasta(`/ 2 de 10/.test(document.querySelector('.test-cab').innerText)`, 2000));
    await terminar(true); ok('Resultado del test', await hasta(`document.querySelector('.resultado')`));

    // Banco de fallos: dos aciertos en sesiones distintas lo sacan; un fallo lo reinicia
    const repaso = async (bien) => { await ir('#/fallos', `/Mis fallos/.test(document.querySelector('#vista').innerText)`); await pulsa('Repasar mis fallos'); await hasta(`location.hash==='#/test'&&document.querySelector('.opcion')`); await terminar(bien); await espera(500); };
    await repaso(true); const a1 = await js(`return ${E}.fallos['${fallada}']?.aciertos`);
    await repaso(false); const a2 = await js(`return ${E}.fallos['${fallada}']?.aciertos`);
    await repaso(true); await repaso(true); const fuera = await js(`return Object.keys(${E}.fallos).length`);
    ok('Banco de fallos: 1 acierto, vuelta a cero, salida con 2', a1 === 1 && a2 === 0 && fuera === 0, `${a1}/${a2}/${fuera}`);

    // Repaso con calendario: lo recuperado vuelve a los 3 días y, si se acierta entonces, se aleja a 7
    const p1 = await js(`const p=${E}.preg['${fallada}'];return p.paso===0&&Math.round((p.prox-p.ult)/864e5)===3`);
    await js(`const S=await import('./js/store.js');for(const p of Object.values(S.st().preg))if(p.prox)p.prox=Date.now()-1e6;S.guardar(true)`);
    await ir('#/'); const p2 = await hasta(`/Repasos de hoy/.test(document.querySelector('#vista').innerText)`, 3000); await ir('#/fallos'); await foto('fallos'); await pulsa('Hacer los repasos'); await hasta(`location.hash==='#/test'&&document.querySelector('.opcion')`); await terminar(true); await espera(500);
    ok('Repaso con calendario: 3 días y luego 7', p1 && p2 && await js(`const p=${E}.preg['${fallada}'];return p.paso===1&&Math.round((p.prox-p.ult)/864e5)===7`), `${p1}/${p2}`);

    // Botón de atrás: cierra el temario sin perder la pregunta y pregunta antes de salir del test o del examen
    const atras = async () => { await js(`history.back()`); await espera(250); }, dialogo = `document.querySelector('.modal-fondo')?.innerText||''`, enTest = `location.hash==='#/test'&&!document.querySelector('.modal-fondo')&&/ 1 de 10/.test(document.querySelector('.test-cab')?.innerText||'')`;
    for (let k = 0; k < 44; k++) { await js(`location.hash=${k % 2 ? `'#/mas'` : `'#/cifras'`}`); await espera(70); } // historial lleno: el navegador solo guarda 50 pantallas
    await ir('#/practica'); await js(`const d=document.querySelectorAll('details.pleg')[3];d.open=true`); await pulsa('Test de todo el bloque', 'details[open] button'); await hasta(`location.hash==='#/test'&&document.querySelector('.opcion')`); await responder(true);
    const at = []; await tecla('Shift', 'ShiftLeft', 16);
    await pulsa('Ver en el temario'); await hasta(`document.querySelector('.modal .prosa')`); await atras(); at.push(await js(`return ${enTest}&&!!document.querySelector('.explica')`)); // atrás cierra el temario
    await pulsa('Ver en el temario'); await hasta(`document.querySelector('.modal .prosa')`); await js(`document.querySelector('.modal .icono-btn').click()`); await espera(250); at.push(await js(`return ${enTest}`)); // la X también
    await atras(); at.push(await js(`return location.hash==='#/test'&&/Seguro que quieres salir del test/.test(${dialogo})`)); await foto('salir'); await pulsa('Seguir con el test', '.modal button'); await espera(250); at.push(await js(`return ${enTest}`));
    await atras(); await atras(); at.push(await js(`return ${enTest}`)); // atrás dos veces: el aviso se cierra y sigue el test
    await pulsa('Ver en el temario'); await hasta(`document.querySelector('.modal .prosa')`); await pulsa('Abrir en el temario', '.modal a'); at.push(await hasta(`/^#\\/temario\\//.test(location.hash)&&!document.querySelector('.modal-fondo')&&document.querySelector('.prosa')`, 3000)); await atras(); at.push(await hasta(enTest, 3000));
    await atras(); await pulsa('Salir', '.modal button'); at.push(await hasta(`location.hash==='#/practica'&&!document.querySelector('.modal-fondo')&&!sessionStorage.getItem('teorico-b:test')`, 3000)); await espera(200); at.push(await js(`return location.hash==='#/practica'`));
    ok('Atrás en un test: cierra el temario y pregunta antes de salir', at.every(Boolean), at.map(Number).join(''));
    const as = []; await ir('#/simulacro', `/Empezar simulacro/.test(document.querySelector('#vista').innerText)`); await pulsa('Empezar simulacro'); await hasta(`document.querySelector('.reloj')`); await js(`document.querySelector('.opcion').click()`);
    await atras(); as.push(await js(`return /Seguro que quieres salir del examen/.test(${dialogo})`)); await pulsa('Seguir con el examen', '.modal button'); await espera(250); as.push(await js(`return !!document.querySelector('.reloj')&&!document.querySelector('.modal-fondo')`));
    await atras(); await pulsa('Salir', '.modal button'); as.push(await hasta(`!document.querySelector('.reloj')&&/Reanudar/.test(document.querySelector('#vista').innerText)`, 3000)); await js(`const S=await import('./js/store.js');S.st().simulacroEnCurso=null;S.guardar(true)`);
    ok('Atrás en el examen: pregunta y lo deja en pausa', as.every(Boolean), as.map(Number).join(''));

    // Desde una pregunta, el temario marca la frase que responde y los enlaces se abren encima sin perder nada
    const cl = []; await js(`const Q=await import('./js/quiz.js');await Q.iniciar({tipo:'ids',ids:['q06-0066','q05-0114'],titulo:'Claves'})`); await hasta(`location.hash==='#/test'&&document.querySelector('.opcion')`); await responder(true);
    cl.push(await js(`return !!document.querySelector('.explica a.ref')`)); await pulsa('Ver en el temario'); cl.push(await hasta(`document.querySelector('.modal .prosa')`, 3000));
    cl.push(await js(`return document.querySelectorAll('.modal .tabla tbody tr').length>=10`)); await js(`document.querySelector('.modal a.ref').click()`); cl.push(await hasta(`document.querySelectorAll('.modal').length===2`, 3000)); await atras(); cl.push(await js(`return document.querySelectorAll('.modal').length===1`));
    await js(`document.querySelector('.modal a.ref').click()`); await hasta(`document.querySelectorAll('.modal').length===2`, 3000); await tecla('Escape', 'Escape', 27); await espera(250); cl.push(await js(`return document.querySelectorAll('.modal').length===1`)); await atras(); cl.push(await js(`return location.hash==='#/test'&&!document.querySelector('.modal')&&!!document.querySelector('.explica')`)); await atras(); await pulsa('Salir', '.modal button'); await espera(300);
    await js(`const Q=await import('./js/quiz.js');await Q.iniciar({tipo:'ids',ids:['q08-0258'],titulo:'Claves'})`); await hasta(`location.hash==='#/test'&&document.querySelector('.opcion')`); await responder(true); await pulsa('Ver en el temario'); cl.push(await hasta(`/Aumenta la distancia/.test(document.querySelector('.modal .clave')?.innerText||'')`, 3000)); await foto('clave'); await atras(); await atras(); await pulsa('Salir', '.modal button'); await espera(300);
    const marc = await js(`const D=await import('./js/data.js'),C=await import('./js/contenido.js');const x=await D.indice(),rec=await C.recursos(),L=await D.preguntas(x.preg.map(q=>q.id));let n=0;const P=new Map();for(const b of await D.temarioCompleto())for(const a of b.apartados)P.set(a.id,C.pintarApartado(a,rec));for(const q of L){const e=C.marcarRespuesta(P.get(x.apartadoDePregunta(q.id)),q);if(e){n++;e.classList.remove('clave')}}return n`); cl.push(marc > 1500); console.log(ancho + ' preguntas con respuesta marcada: ' + marc);
    ok('Temario desde la pregunta: respuesta marcada y enlaces', cl.every(Boolean), cl.map(Number).join(''));

    // Señales dibujadas dentro del temario
    const lam = await js(`const mal=[];let n=0;const V=document.querySelector('#vista'),T=await import('./js/views/temario.js');for(const b of [2,3,4,6,7,9,10]){for(const a of (await (await fetch('data/temario/b'+String(b).padStart(2,'0')+'.json')).json()).apartados){if(!a.bloques.some(x=>x.t==='laminas'))continue;const c=document.createElement('div');V.replaceChildren(c);await T.render(c,[a.id]);for(const l of V.querySelectorAll('.laminas li')){n++;const s=l.querySelectorAll('.lam > svg'),k=l.querySelector('.lam').getBoundingClientRect(),d=l.lastChild.getBoundingClientRect();if(!s.length||[...s].some(z=>z.getBoundingClientRect().width<30||z.getBoundingClientRect().right>k.right+1)||d.right>innerWidth||d.left<k.right)mal.push(a.id)}}}return {n,mal:[...new Set(mal)]}`);
    ok('Señales dibujadas en el temario', lam.n > 150 && !lam.mal.length, lam.n + ' ' + lam.mal.join(' '));

    // Resúmenes, comparador, cifras, dibujos y voz
    const rep = await js(`const mal=[];const V=document.querySelector('#vista'),R=await import('./js/views/repasar.js');const D=await import('./js/data.js');const C=await D.json('comparador.json');const pinta=async(f,a)=>{const c=document.createElement('div');V.replaceChildren(c);await f(c,[a]);if(document.documentElement.scrollWidth>innerWidth+1||/no disponible|¿b\\d|\\[object|undefined|NaN/.test(V.textContent)||V.textContent.length<200)mal.push(a)};for(let i=1;i<=10;i++)await pinta(R.resumen,String(i));for(const p of C.pares)await pinta(R.comparar,p.id);return mal`);
    ok('10 resúmenes y todas las comparaciones', !rep.length, rep.join(' ')); await ir('#/resumen/4', `document.querySelector('.prosa')`); await foto('resumen'); await ir('#/comparar'); await foto('comparar'); await js(`document.querySelector('#vista a.item').click()`); await hasta(`document.querySelector('.comparar')`); await foto('comparacion');
    const esen = await js(`const mal=[];const V=document.querySelector('#vista'),R=await import('./js/views/esenciales.js');const D=await import('./js/data.js');for(const f of (await D.json('esenciales.json')).fichas){const c=document.createElement('div');V.replaceChildren(c);await R.render(c,[f.id]);const fuera=[...V.querySelectorAll('.tabla-env')].some(t=>t.scrollWidth>t.clientWidth+1);if(fuera||document.documentElement.scrollWidth>innerWidth+1||/¿b\\d|\\[object|undefined|NaN|\\{b/.test(V.textContent)||!V.querySelector('.tapable'))mal.push(f.id)}return mal`);
    ok('Tablas esenciales sin desbordar', !esen.length, esen.join(' '));
    await ir('#/esenciales/velocidad-carretera'); await foto('esenciales'); await pulsa('Tapar y probarme'); const tap = await js(`const n=document.querySelectorAll('.tapado').length;document.querySelector('.tapado').click();return [n,document.querySelectorAll('.tapado').length]`); await foto('esencialestapada'); await pulsa('Ver todo'); ok('Tapar y destapar respuestas', tap[0] === 9 && tap[1] === 8 && !(await js(`return document.querySelectorAll('.tapado').length`)), tap.join('/'));
    const rap = await js(`const {componer}=await import('./js/quiz.js');const {st}=await import('./js/store.js');const x=await (await import('./js/data.js')).indice();const e=st(),P=e.preg,F=e.fallos,R=[];
      const caso=async(vistas,fallos)=>{e.preg={};e.fallos={};x.preg.slice(0,vistas).forEach((q,i)=>{const mal=i<fallos;e.preg[q.id]={n:1,ok:mal?0:1,ko:mal?1:0,ult:1000+i,bien:!mal};if(mal)e.fallos[q.id]={aciertos:0,ts:1}});const c=new Set();for(let k=0;k<40;k++){const l=(await componer({tipo:'rapido'})).ids;c.add([new Set(l).size,l.filter(i=>!e.preg[i]).length,l.filter(i=>e.fallos[i]).length].join('-'))}R.push([...c].join(' '))};
      await caso(400,200);await caso(400,0);await caso(0,0);await caso(x.preg.length,200);await caso(x.preg.length-2,200);e.preg=P;e.fallos=F;return R.join(' | ')`);
    ok('Test rápido: 4 nuevas y 1 fallada', rap === '5-4-1 | 5-5-0 | 5-5-0 | 5-0-1 | 5-2-1', rap);
    await ir('#/cifras'); await pulsa('Todas mezcladas'); await hasta(`document.querySelector('.opcion')`); await foto('cifras'); for (let k = 0; k < 10; k++) { await js(`document.querySelector('.opcion').click()`); await js(`document.querySelector('#sig').click()`); } ok('Entrenador de cifras', await hasta(`document.querySelector('.resultado')`, 2000) && await js(`await new Promise(r=>setTimeout(r,500));return Object.keys(${E}.cifras).length===10`));
    const malC = await js(`const {recursos}=await import('./js/contenido.js');const D=await import('./js/data.js');const {norm}=await recursos();const {cifra}=await import('./js/contenido.js');return (await D.json('cifras.json')).cifras.filter(c=>/¿/.test(cifra(norm,c.clave))).map(c=>c.id)`); ok('Todas las cifras tienen valor', !malC.length, malC.join(' '));
    await js(`const Q=await import('./js/quiz.js');await Q.iniciar({tipo:'ids',ids:['q06-0014','q05-0052'],titulo:'Dibujos'})`); ok('Pregunta con dibujo', await hasta(`document.querySelector('.escena-preg svg')`)); await foto('dibujo'); ok('Botón de escuchar', await js(`return /Escuchar/.test(document.querySelector('.voz')?.innerText||'')`)); await js(`sessionStorage.removeItem('teorico-b:test')`); await cdp('Page.navigate', { url: url + '?r=0' }); await hasta(`document.querySelector('#vista .btn')`);
    await ir('#/temario'); const nEs = await js(`return Number(document.querySelector('.segmentos button').innerText.match(/\\d+/)[0])`); ok('Ruta esencial', nEs > 100 && nEs < 300, nEs + ' apartados');

    // Simulacro: responder, cambiar, dudosa, pausar con recarga, reanudar y entregar
    const simular = async (fallos, entero) => {
      await ir('#/simulacro', `/Empezar simulacro/.test(document.querySelector('#vista').innerText)`); await pulsa('Empezar simulacro'); await hasta(`document.querySelectorAll('.mapa-preg button').length===30`);
      const sinCorr = await js(`document.querySelectorAll('.opcion')[0].click();await new Promise(r=>setTimeout(r,60));document.querySelectorAll('.opcion')[1].click();await new Promise(r=>setTimeout(r,60));return !document.querySelector('.explica,.opcion.correcta')&&document.querySelectorAll('.opcion.elegida').length===1`);
      if (entero) { ok('Simulacro sin corrección y con cambio de respuesta', sinCorr); await pulsa('Dudosa'); await foto('simulacro'); await espera(300); await cdp('Page.reload'); await hasta(`document.querySelectorAll('.mapa-preg button').length===30||/Reanudar/.test(document.querySelector('#vista').innerText)`); await pulsa('Reanudar'); ok('Reanudar el simulacro tras cerrar', await hasta(`document.querySelectorAll('.mapa-preg button.resp').length===1&&document.querySelectorAll('.mapa-preg button.dud').length===1`)); }
      const corr = await js(`const D=await import('./js/data.js');const s=(await import('./js/store.js')).st().simulacroEnCurso;const q=await D.preguntas(s.preguntas);window.__blo=new Set(q.map(x=>x.bloque)).size;return q.map(x=>x.correcta)`);
      await js(`const c=${JSON.stringify(corr)};for(let i=0;i<30;i++){document.querySelectorAll('.mapa-preg button')[i].click();const k=i<${fallos}?(c[i]+1)%3:c[i];document.querySelectorAll('.opcion')[k].click()}`);
      const bl = await js(`return window.__blo`);
      await pulsa('Entregar examen'); await hasta(`document.querySelector('.modal-fondo')`); await pulsa('Entregar', '.modal button'); await hasta(`document.querySelector('.resultado')`); return bl;
    };
    const bl = await simular(3, true); ok('Preguntas de todos los bloques', bl === idx.b.length, bl + ' bloques'); ok('3 fallos: APTO', await js(`return document.querySelector('.nota').innerText==='APTO'`)); await foto('resultado');
    ok('Revisión de fallos y dudosas', await js(`return /Fallos \\(3\\)/.test(document.querySelector('#vista').innerText)&&/Dudosas \\(1\\)/.test(document.querySelector('#vista').innerText)&&document.querySelectorAll('.explica').length===3`));
    await simular(4, false); ok('4 fallos: NO APTO', await js(`return document.querySelector('.nota').innerText==='NO APTO'`));
    // Agotar el tiempo
    await ir('#/simulacro', `/Empezar simulacro/.test(document.querySelector('#vista').innerText)`); await pulsa('Empezar simulacro'); await hasta(`document.querySelectorAll('.mapa-preg button').length===30`); await js(`(await import('./js/store.js')).st().simulacroEnCurso.restante=1`); ok('Se entrega solo al agotar el tiempo', await hasta(`/tiempo agotado/.test(document.querySelector('#vista').innerText)`, 6000));

    // Trampas, rápido, tarjetas, buscador, plan
    // Exámenes oficiales con un paquete inventado: carga, examen con su propia cuenta y reparto por temas
    await ir('#/oficiales'); ok('Exámenes oficiales sin archivo', await hasta(`/uso personal/.test(document.querySelector('#vista').innerText)`));
    const antesOf = await js(`return [${E}.simulacros.length,Object.keys(${E}.preg).length]`);
    await js(`const O=await import(new URL('js/oficiales.js',document.baseURI).href);const t=(id)=>({id,titulo:'Prueba '+id,preguntas:Array.from({length:30},(_,i)=>({enunciado:'Pregunta '+i,opciones:['Una','Dos','Tres'],correcta:0,bloque:i<27?3:4}))});await O.guardarPaquete({app:'teorico-b-oficiales',tests:[t('a'),t('b'),t('c')]})`);
    await ir('#/que-cae'); ok('Qué cae: reparto contado', await hasta(`/90 % del examen/.test(document.querySelector('#vista').innerText)`));
    await ir('#/oficiales'); await pulsa('Prueba a'); await hasta(`location.hash==='#/simulacro'&&document.querySelector('.reloj')`); await js(`document.querySelector('.opcion').click()`);
    await pulsa('Entregar examen'); await js(`[...document.querySelectorAll('.modal-fondo button')].find(b=>b.textContent.trim()==='Entregar').click()`); await hasta(`/resultado/.test(location.hash)&&/APTO/.test(document.querySelector('#vista').innerText)`);
    const trasOf = await js(`const e=${E};return [e.simulacros.length,Object.keys(e.preg).length,e.simulacros.at(-1).oficial,e.simulacros.at(-1).fallos]`);
    ok('Examen oficial con su propia cuenta', trasOf[0] === antesOf[0] + 1 && trasOf[1] === antesOf[1] && trasOf[2] === 'a' && trasOf[3] === 29, trasOf.join('/'));
    await ir('#/simulacro'); await pulsa('Empezar simulacro'); await hasta(`document.querySelector('.reloj')`);
    const nb3 = await js(`return ${E}.simulacroEnCurso.preguntas.filter(q=>/^(q03|qs|ps)/.test(q)).length`); ok('Simulacro con el reparto oficial', nb3 === 19, nb3);
    await js(`document.querySelector('.test-cab .icono-btn').click();const O=await import(new URL('js/oficiales.js',document.baseURI).href);await O.quitarPaquete()`);
    await ir('#/trampas'); await js(`[...document.querySelectorAll('#vista button')].find(b=>!b.disabled).click()`); ok('Modo trampas', await hasta(`location.hash==='#/test'&&document.querySelector('.opcion')`)); await js(`sessionStorage.removeItem('teorico-b:test')`);
    await cdp('Page.navigate', { url: url + '?r=1' }); await hasta(`document.querySelector('#vista .btn')`); await pulsa('Test rápido'); ok('Test rápido de 5', await hasta(`/de 5/.test(document.querySelector('.test-cab')?.innerText||'')`));
    await js(`sessionStorage.removeItem('teorico-b:test')`); await cdp('Page.navigate', { url: url + '?r=2' }); await hasta(`document.querySelector('#vista .btn')`);
    for (const k of [0, 1]) { await ir('#/'); await ir('#/senales/tarjetas', `/Rondas/.test(document.querySelector('#vista').innerText)`); await js(`document.querySelectorAll('.segmentos button')[${k}].click()`); await pulsa('Empezar'); await espera(200); await foto('tarjetas' + k); ok('Tarjetas de señales, sentido ' + (k + 1), await hasta(`document.querySelectorAll('.opcion').length===3&&!/\\[object|null/.test(document.querySelector('#vista').innerText)`, 3000)); }
    const primero = async (q) => { await ir('#/buscar?q=' + encodeURIComponent(q)); await hasta(`document.querySelector('#vista a.item[href^="#/temario/t"]')`); return js(`return document.querySelector('#vista a.item[href^="#/temario/t"]')?.getAttribute('href').slice(10)`); };
    const bs = []; for (const [q, t] of [['porros', 't08-23'], ['velocidad máxima autopista', 't04-05'], ['adelantar por la derecha', 't05-10'], ['v16', 't10-16'], ['boca a boca', 't10-09'], ['rotonda', 't06-05']]) bs.push((await primero(q)) === t);
    ok('Buscador', bs.every(Boolean) && await js(`return document.querySelectorAll('#vista mark').length>0`), bs.map(Number).join('')); await foto('buscar');
    // Resumen de cada apartado, señales junto a su texto y dibujos dentro del temario
    const br = await js(`const mal=[];let nb=0,ns=0,nd=0;const V=document.querySelector('#vista'),T=await import('./js/views/temario.js');for(let b=1;b<=10;b++)for(const a of (await (await fetch('data/temario/b'+String(b).padStart(2,'0')+'.json')).json()).apartados){const c=document.createElement('div');V.replaceChildren(c);await T.render(c,[a.id]);if(c.querySelector('.breve p'))nb++;else mal.push(a.id+' sin resumen');ns+=c.querySelectorAll('.juntas li button svg').length;const d=c.querySelectorAll('.escena > div > svg').length;nd+=d;if(d!==a.bloques.filter(x=>x.t==='escena').length)mal.push(a.id+' dibujo');if(document.documentElement.scrollWidth>innerWidth+1)mal.push(a.id+' se sale')}return {mal,nb,ns,nd}`);
    ok('Resumen, señales emparejadas y dibujos en el temario', !br.mal.length && br.nb === 380 && br.ns > 300 && br.nd >= 34, `${br.nb} resúmenes, ${br.ns} señales, ${br.nd} dibujos ${br.mal.slice(0, 5).join(', ')}`);
    await ir('#/temario/b05'); await pulsa('Repasar solo los resúmenes'); ok('Repaso solo con resúmenes', await hasta(`document.querySelectorAll('.breve-lista').length>5`)); await foto('breves'); await pulsa('Ocultar los resúmenes');
    await ir('#/temario/t03-43'); await hasta(`document.querySelector('.juntas button')`); await js(`document.querySelector('.juntas button').click()`); ok('Señal ampliada desde el temario', await hasta(`document.querySelector('.modal .senal-grande svg')`)); await atras();
    await ir('#/plan'); await js(`const d=new Date(Date.now()+40*864e5).toISOString().slice(0,10);const i=document.querySelector('#vista input[type=date]');i.value=d;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))`); await pulsa('Guardar'); ok('Plan de estudio', await hasta(`/(preguntas|apartados)/.test(document.querySelector('#vista').innerText)&&JSON.parse(localStorage.getItem('teorico-b:progreso')).plan`)); await foto('planhecho');
    await ir('#/estadisticas'); await foto('estadisticashechas');
    // Reporte
    await ir('#/temario/' + idx.apt[0], `document.querySelector('.prosa')`); await pulsa('Reportar un error'); await hasta(`document.querySelector('.modal textarea')`); await js(`document.querySelector('.modal textarea').value='nota de prueba'`); await js(`[...document.querySelectorAll('.modal button')].at(-1).click()`); await espera(500); ok('Reportar apartado', await js(`return ${E}.reportes?.length===1`));

    // Dos ventanas abiertas a la vez: se suman, no se pisan
    const dv = await js(`const S=await import('./js/store.js'),K='teorico-b:progreso';S.guardar(true);const o=JSON.parse(localStorage.getItem(K)),ids=(await (await import('./js/data.js')).indice()).preg.filter(q=>!o.preg[q.id]).slice(0,2).map(q=>q.id);o.preg[ids[0]]={n:1,ok:1,ko:0,pri:1,ult:Date.now(),bien:true,racha:1};localStorage.setItem(K,JSON.stringify(o));S.registrarRespuesta(ids[1],true,S.nuevaSesion());S.guardar(true);const f=JSON.parse(localStorage.getItem(K));return !!f.preg[ids[0]]&&!!f.preg[ids[1]]`);
    ok('Dos ventanas no se pisan el progreso', dv);
    await js(`document.querySelector('.saltar').click()`); await espera(200); ok('«Saltar al contenido» no cambia de pantalla', await js(`return location.hash!=='#vista'&&document.activeElement.id==='vista'`));
    // Un examen cuyas preguntas ya no están no se puede entregar como apto
    await js(`const S=await import('./js/store.js');window.__sc=S.st().simulacroEnCurso;S.st().simulacroEnCurso={id:'x-prueba',inicio:1,preguntas:['of-nada'],respuestas:[null],dudosas:[false],restante:60,actual:0,activo:true,oficial:'x'};S.guardar(true)`); await ir('#/ajustes'); await js(`location.hash='#/simulacro'`);
    ok('Examen sin preguntas no da apto', await hasta(`document.querySelector('#vista').innerText.includes('Faltan las preguntas')`)); await js(`const S=await import('./js/store.js');S.st().simulacroEnCurso=window.__sc;S.guardar(true)`); await ir('#/ajustes');
    // Exportar e importar (código y archivo): se fusiona, no se pisa
    const r = await js(`const S=await import('./js/store.js');S.guardar(true);const cod=await S.exportarCodigo(),arch=JSON.stringify(S.exportar());const a=JSON.parse(localStorage.getItem('teorico-b:progreso'));
      S.borrarTodo();const x=(await import('./js/data.js'));const id=(await x.indice()).preg.findLast(q=>!a.preg[q.id]).id;S.registrarRespuesta(id,false,S.nuevaSesion());S.guardar(true);
      S.fusionar(await S.leerCodigo(cod));S.guardar(true);const b=JSON.parse(localStorage.getItem('teorico-b:progreso'));S.fusionar(JSON.parse(arch));S.guardar(true);const c=JSON.parse(localStorage.getItem('teorico-b:progreso'));
      const n=o=>Object.keys(o).length;return {todo:Object.keys(a.preg).every(k=>b.preg[k]&&b.preg[k].ult===a.preg[k].ult),propia:!!b.preg[id],sim:b.simulacros.length===a.simulacros.length,lei:n(b.leidos)===n(a.leidos),idem:n(c.preg)===n(b.preg)&&c.simulacros.length===b.simulacros.length,rep:c.reportes.length}`);
    ok('Exportar e importar fusiona sin pisar', r.todo && r.propia && r.sim && r.lei && r.idem && r.rep === 1, JSON.stringify(r));

    // Sin conexión: se apaga el servidor y se recarga
    await new Promise((z) => { srv.close(z); srv.closeAllConnections(); }); srv = null;
    await cdp('Page.navigate', { url: url + '?sin=red' }); ok('Arranca sin conexión', await hasta(`/Qué toca hoy|Tu progreso/.test(document.querySelector('#vista').innerText)`));
    await ir('#/temario/' + idx.apt.at(-1), `document.querySelector('.prosa')`); ok('Temario sin conexión', await js(`return !!document.querySelector('.prosa')`));
    await ir('#/practica'); await pulsa('Test de todo'); ok('Test sin conexión', await hasta(`location.hash==='#/test'&&document.querySelector('.opcion')`)); await ir('#/senales'); ok('Señales sin conexión', await hasta(`document.querySelectorAll('.senal-mini').length>0`));
    ok('Sin errores de JavaScript', !errores.length, errores.slice(0, 3).join(' | ').slice(0, 400));
    ws.close();
  } catch (e) { ok('La prueba se interrumpió', false, e.stack); } finally { if (cerrar) await cerrar().catch(() => {}); nav.kill(); if (srv) { srv.close(); srv.closeAllConnections(); } await espera(300); try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5 }); } catch { /* perfil en uso */ } }
  return res;
}
const cual = process.argv[4];
const m = cual !== '1280' ? await probar(380, 780, 8301) : [], d = cual !== '380' ? await probar(1280, 800, 8302) : [];
let malos = 0;
for (const [e] of [...m, ...d]) if (e === 'MAL') malos++;
console.log(malos ? `\n${malos} comprobaciones fallidas` : '\nTODO CORRECTO'); clearTimeout(tope); cerrar(); setTimeout(() => process.exit(malos ? 1 : 0), 500);
