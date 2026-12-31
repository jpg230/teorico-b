// Localiza en un apartado del temario la frase, fila o caja que responde a una pregunta. La usan la app y la auditoría.
const VACIAS = new Set('que los las una uno unos unas del con por para sin son sus este esta estos estas ese esa eso como cuando donde pero mas muy tambien entre sobre desde hasta puede pueden debe deben hay ser esta estan tiene tienen cual cuales cada otro otra otros otras solo aunque porque siempre nunca todo todos toda todas mismo misma antes despues qué'.split(' '));
export const raices = (s) => String(s ?? '').replace(/(\d)\.(\d{3})/g, '$1$2').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9,]+/g, ' ').split(/[ ]+|,(?!\d)/).filter((w) => w && (/\d/.test(w) || (w.length > 2 && !VACIAS.has(w)))).map((w) => (/\d/.test(w) ? w : w.replace(/(ciones|cion|mente|es|s)$/, '').slice(0, 6)));
// textos: trozos del apartado. Devuelve el que más comparte con la respuesta correcta y su motivo, y qué parte de la respuesta aparece.
export function pista(q, textos) {
  const T = textos.map((t) => new Set(raices(t))), n = T.length, df = new Map();
  for (const t of T) for (const w of t) df.set(w, (df.get(w) || 0) + 1);
  const peso = new Map(), suma = (s, k) => { for (const w of new Set(raices(s))) peso.set(w, (peso.get(w) || 0) + k * (/\d/.test(w) ? 1.6 : 1)); };
  suma(q.opciones[q.correcta], 1.4); suma(q.explicacion, 1); suma(q.enunciado, 0.6);
  let total = 0, dentro = 0, mejor = -1, max = 0, segundo = 0;
  for (const [w, p] of peso) { total += p; if (df.has(w)) dentro += p; }
  T.forEach((t, i) => { let s = 0; for (const [w, p] of peso) if (t.has(w)) s += p * Math.log(1 + n / df.get(w)); s /= Math.sqrt(6 + t.size); if (s > max) { segundo = max; max = s; mejor = i; } else if (s > segundo) segundo = s; });
  let enMejor = 0; if (mejor >= 0) for (const [w, p] of peso) if (T[mejor].has(w)) enMejor += p;
  return { i: mejor, cubre: total ? dentro / total : 0, enMejor: total ? enMejor / total : 0, claro: segundo ? max / segundo : 9 };
}
