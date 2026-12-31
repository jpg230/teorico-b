// Buscador del temario: entiende palabras de la calle, ignora tildes y plurales y ordena por lo que mejor responde.
// Sin DOM, para poder probarlo también desde Node.
import { raices } from './pista.js';

// [cómo lo dice la gente, cómo lo dice el temario]. Se busca lo escrito y también sus equivalentes.
const SINONIMOS = [
  ['carnets?|carnes?( de conducir)?', ['permiso conducción']], ['autoescuelas?', ['escuela conductores']],
  ['porros?|marihuana|maria|hachis|petas?|fumad[oa]s?', ['cannabis']], ['coca|farlopa|rayas?', ['cocaína']], ['drogad[oa]s?|colocad[oa]s?', ['drogas']],
  ['botellon(es)?|borrach[oa]s?|cervezas?|copas?|cubatas?|vino|bebid[oa]s?|beber', ['alcohol']], ['alcoholemia|control de alcohol|soplar|alcoholimetros?', ['alcoholemia', 'prueba alcohol', 'tasa alcohol']],
  ['moviles?|whatsapp|telefonos?', ['teléfono', 'móvil conducir'], 0.45], ['cascos|auriculares', ['auriculares']], ['gps|navegador(es)?', ['navegador']],
  ['aparcar|aparcamientos?|aparcad[oa]s?', ['estacionar', 'estacionamiento']], ['doble fila', ['doble fila']], ['zona azul|ora|parquimetros?', ['estacionamiento limitado', 'zona azul']],
  ['policias?|guardia civil|guardias?|poli', ['agente']], ['multas?|multad[oa]s?', ['sanción', 'multa', 'infracción']],
  ['patinetes?( electricos?)?', ['vehículos movilidad personal', 'VMP']], ['bicis?', ['bicicleta', 'ciclista']], ['rotondas?', ['glorieta']],
  ['paso de cebra|pasos de cebra|cebra', ['paso peatones']], ['buses|bus|autocar(es)?', ['autobús']],
  ['silla(s|ta)?( de| para)?( (niñ|nin)[oa]s?| bebes?)?|sistema retencion', ['retención infantil']], ['bebes?|crios?', ['menores', 'niños']],
  ['triangulos?', ['triángulos preseñalización', 'triángulos V-16', 'triángulos accidente'], 0.4], ['luces? largas?|largas', ['luz carretera']], ['luces? cortas?|cortas', ['luz cruce']],
  ['intermitentes?', ['indicadores dirección', 'intermitente']], ['warning|cuatro intermitentes|luces? de emergencia', ['señal emergencia', 'luz emergencia']],
  ['pitar|pito|claxon|bocina', ['claxon', 'señales acústicas']], ['la l|ele|placa l', ['conductor novel', 'V-13']], ['novat[oa]s?|noveles|novel', ['novel']],
  ['pegatinas?|etiquetas?', ['distintivo']], ['grua', ['retirada vehículo', 'grúa']], ['cansancio|cansad[oa]s?', ['fatiga']], ['dormirse|dormid[oa]s?|dormir', ['sueño']],
  ['boca a boca|reanimacion|masaje cardiaco|rcp', ['reanimación', 'RCP']], ['ruedas?', ['neumático', 'rueda']], ['gasolina|gasoil|diesel|repostar', ['combustible', 'repostaje']],
  ['freno de mano', ['freno estacionamiento']], ['perros?|gatos?|mascotas?', ['animales', 'perro']], ['atascos?|retenciones', ['atasco', 'congestión']],
  ['choques?|chocar|golpes?|colision(es)?', ['accidente', 'colisión']], ['caravanas?', ['caravana', 'remolque']], ['ciudad|pueblo', ['ciudad', 'poblado', 'vías urbanas']], ['carreteras?', ['carretera convencional', 'carretera'], 0.8], ['gafas|lentillas', ['gafas', 'lentes']],
  ['averias?|tirad[oa]|me paro|se para|averiad[oa]', ['avería', 'inmovilizado']], ['radar(es)?', ['radar', 'cinemómetro']], ['perder el control|patinar|resbalar|derrapar|derrape', ['derrape', 'adherencia']], ['embarazadas?', ['embarazada']],
  ['velocidad maxima|limites? de velocidad|a cuanto|km ?/ ?h', ['velocidad máxima', 'límite velocidad', 'límite genérico', 'velocidades máximas']], ['saltarse|saltarme', ['no respetar']], ['itv', ['ITV', 'inspección técnica']],
  ['papeles|documentos|documentacion', ['documentación']], ['caducad[oa]s?|caduca|renovar|renovacion', ['vigencia', 'renovar']], ['herid[oa]s?', ['heridos', 'socorrer']],
  ['chalecos?', ['chaleco']], ['carril bus', ['carril reservado', 'carril bus']], ['adelantar por la derecha', ['adelantar derecha']], ['fila|colas?', ['fila', 'cola']], ['quitar puntos|quitan puntos|perder puntos|puntos', ['puntos']],
];
// Lo que suele querer encontrar quien escribe estas palabras: sube el apartado que lo contesta
export const ETIQUETAS = {
  't04-05': 'velocidad máxima autopista autovía carretera límite velocidad coche turismo', 't04-09': 'velocidad máxima ciudad calle poblado límite velocidad', 't04-10': 'velocidad máxima travesía',
  't08-10': 'alcohol alcoholemia tasa alcohol máximo beber', 't08-11': 'alcohol novel', 't08-18': 'prueba alcohol soplar', 't08-04': 'móvil teléfono manos libres', 't02-21': 'puntos móvil stop semáforo perder puntos', 't02-20': 'puntos alcohol',
  't06-17': 'ambulancia policía bomberos urgencia', 't06-19': 'ambulancia policía bomberos sirena apartarse', 't05-10': 'adelantar derecha izquierda', 't05-15': 'adelantar bicicleta ciclista', 't05-26': 'parar prohibido autopista', 't05-27': 'estacionar prohibido doble fila zona azul estacionamiento limitado', 't05-20': 'estacionar parar diferencia',
  't04-15': 'distancia seguridad', 't04-16': 'distancia seguridad segundos', 't10-14': 'avería autopista inmovilizado', 't10-16': 'avería triángulos baliza', 't10-15': 'avería autopista', 't02-01': 'permiso conducción', 't02-10': 'permiso conducción sacar examen', 't02-11': 'examen teórico preguntas fallos',
  't02-12': 'permiso conducción caducidad vigencia', 't02-27': 'documentación papeles', 't02-38': 'seguro obligatorio', 't10-09': 'reanimación RCP boca a boca', 't10-06': 'heridos socorrer', 't09-11': 'neumático rueda dibujo desgaste', 't07-09': 'perro animales viajar', 't07-59': 'niebla luces', 't10-26': 'multa sanción cuánto', 't02-41': 'triciclo',
  't03-15': 'semáforo amarillo rojo verde', 't06-03': 'stop ceda', 't06-05': 'glorieta entrar preferencia', 't07-31': 'luz carretera largas', 't07-32': 'luz cruce cortas', 't03-49': 'zona azul señal',
};
const llano = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const EQUIV = SINONIMOS.map(([de, a, k = 1]) => [new RegExp(`(^|\\s)(${de})(?=\\s|$)`), a, k]); // k: cuánto vale la palabra tal cual

// Los códigos de señal valen con guion o sin él: V-16, v16
const prepara = (s) => llano(s).replace(/\b([a-z])\s?-\s?(\d+[a-z]?)\b/g, 'cod$1$2').replace(/\b([prsvtg])(\d{1,3}[a-z]?)\b/g, 'cod$1$2').replace(/\bco2\b/g, 'coo2');
export const claves = (s) => raices(prepara(s)).map((w) => w.replace(/^(\d+),0+$/, '$1'));

// Convierte lo escrito en grupos; cada grupo vale si aparece cualquiera de sus alternativas
export function interpretar(q) {
  let resto = ' ' + prepara(q).replace(/[¿?¡!.,;:](?!\d)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const grupos = [];
  for (const [re, alt, k] of EQUIV) { const m = resto.match(re); if (!m) continue; resto = resto.replace(re, '$1'); const g = [[claves(m[2]), k], ...alt.map((x) => [claves(x), k < 1 ? 1 : 0.95])].filter((x) => x[0].length); if (g.length) grupos.push(g); }
  const sobra = new Set('cuanto cuanta cuantos cuantas quien quienes quitan quitar pasa pasan llevar lleva llevo hago hacer puedo poner pongo tengo cosas'.split(' ').map((w) => claves(w)[0]));
  const sueltas = claves(resto).filter((w, i, l) => l.indexOf(w) === i), utiles = sueltas.filter((w) => !sobra.has(w));
  for (const w of utiles.length || grupos.length ? utiles : sueltas) grupos.push([[[w], 1]]);
  return grupos;
}

const casa = (w, t) => t === w || (w.length >= 4 && t.length > w.length && t.startsWith(w));
// fichas: [{ campos: { titulo, breve, cuerpo }, extra }]. Los textos se trocean una sola vez.
export function preparar(fichas) {
  const df = new Map();
  for (const f of fichas) {
    f.t = {}; f.todas = new Map(); f.trozos = [f.campos.titulo, f.campos.claves, f.campos.breve, ...(f.partes || [f.campos.cuerpo])].map((x) => new Set(claves(x)));
    for (const [k, x] of Object.entries(f.campos)) { const c = claves(x); f.t[k] = c; for (const w of c) f.todas.set(w, (f.todas.get(w) || 0) + 1); }
    for (const w of f.todas.keys()) df.set(w, (df.get(w) || 0) + 1);
  }
  return { fichas, df, n: fichas.length };
}
const PESO = { titulo: 5, claves: 5, breve: 4, cuerpo: 1 };
function puntosDe(f, w, ind) {
  let s = 0, d = 0;
  for (const [k, l] of Object.entries(f.t)) { let c = 0; for (const t of l) if (casa(w, t)) c += t === w ? 1 : 0.6; if (c) s += (PESO[k] || 1) * (c / (c + 1.2)) * (k === 'cuerpo' ? 2.2 / (1 + l.length / 500) : 1 + 2 / l.length); }
  if (!s) return 0;
  for (const [t, c] of ind.df) if (casa(w, t)) d = Math.max(d, c);
  return s * Math.log(1 + ind.n / (d || 1));
}
const tiene = (t, w) => { if (t.has(w)) return true; if (w.length >= 4) for (const x of t) if (casa(w, x)) return true; return false; };
const juntas = (f, alt) => f.trozos.some((t) => alt.every((w) => tiene(t, w)));
export function buscarEn(ind, q) {
  const grupos = interpretar(q); if (!grupos.length) return { grupos, lista: [], completas: 0 };
  const lista = [];
  for (const f of ind.fichas) {
    let total = 0, n = 0; const palabras = new Set();
    for (const g of grupos) {
      let mejor = 0;
      for (const [alt, k] of g) { if (alt.length > 1 && !juntas(f, alt)) continue; const l = alt.map((w) => puntosDe(f, w, ind)); if (l.every((v) => v > 0)) { const v = (Math.min(...l) + l.reduce((a, b) => a + b, 0) / l.length) / 2 * k; alt.forEach((w) => palabras.add(w)); if (v > mejor) mejor = v; } }
      if (mejor) { n++; total += mejor; }
    }
    if (!n) continue;
    // Vale más si una misma frase lo reúne todo
    if (grupos.length > 1 && f.trozos.some((t) => grupos.every((g) => g.some(([alt]) => alt.every((w) => tiene(t, w)))))) total *= 1.6;
    lista.push({ f, n, palabras, peso: total * (f.extra || 1) });
  }
  lista.sort((a, b) => b.n - a.n || b.peso - a.peso);
  const max = lista.length ? lista[0].n : 0;
  return { grupos, lista: lista.filter((r) => r.n === max), completas: max === grupos.length };
}
// Marca en un texto las palabras encontradas. Devuelve trozos [texto, marcado]
export function trozos(texto, palabras) {
  const o = [], re = /[A-Za-zÀ-ÿ0-9]+(?:-\d+\w?)?/g; let i = 0, m;
  while ((m = re.exec(texto))) { const c = claves(m[0]); if (c.length && c.some((t) => [...palabras].some((w) => casa(w, t)))) { if (m.index > i) o.push([texto.slice(i, m.index), false]); o.push([m[0], true]); i = re.lastIndex; } }
  if (i < texto.length) o.push([texto.slice(i), false]);
  return o;
}
