// Construye data/novedades.json desde docs/novedades.json, cambiando los puntos del mapa por los apartados del temario que los explican.
import { leer, listar, escribir } from './lib.mjs';
const de = new Map(); for (const f of listar('data/temario', /^b\d\d\.json$/)) for (const a of leer(f).apartados) for (const p of a.puntos) if (!de.has(p)) de.set(p, a.id);
const x = leer('docs/novedades.json'); let faltan = [];
const items = x.items.map(({ puntos = [], ...r }) => { for (const p of puntos) if (!de.has(p)) faltan.push(p); return { ...r, apartados: [...new Set(puntos.map((p) => de.get(p)).filter(Boolean))] }; });
escribir('data/novedades.json', { items }, true);
console.log(`${items.length} novedades${faltan.length ? '; puntos sin apartado: ' + faltan.join(' ') : ''}`);
