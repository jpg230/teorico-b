// Exámenes oficiales de la DGT (paquete local) y pantalla «Qué cae en el examen».
import { st, guardar } from '../store.js';
import * as D from '../data.js';
import * as O from '../oficiales.js';
import { h, ico, barra, chip, cab, pct, fecha, confirmar, aviso, anade } from '../ui.js';
import { resumen } from '../stats.js';
import { iniciar } from '../quiz.js';
import { repintar } from '../app.js';

const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });
const URL_DGT = 'https://sedeapl.dgt.gob.es/WEB_EXAM_AUTO/';

export async function render(cont) {
  const x = await D.indice(), e = st(), p = await O.paquete();
  const cargar = () => {
    const inp = h('input', { type: 'file', accept: '.json,application/json,text/plain,application/octet-stream' });
    inp.addEventListener('change', async () => { const f = inp.files[0]; if (!f) return;
      try { const q = await O.guardarPaquete(JSON.parse(await f.text())); aviso(`Cargados ${q.tests.length} exámenes con ${q.porId.size} preguntas.`); repintar(); } catch (err) { aviso('No se pudo cargar: ' + (err.message || err), { ms: 6000 }); } });
    inp.click();
  };
  const empezar = async (t) => {
    if (e.simulacroEnCurso && !(await confirmar('Empezar un examen', 'Tienes un examen a medias. Si empiezas este, el anterior se descarta.', { si: 'Empezar este', peligro: true }))) return;
    const ids = t.preguntas.map((q) => q.id);
    e.simulacroEnCurso = { id: `${e.dispositivo}-${Date.now().toString(36)}`, inicio: Date.now(), oficial: t.id, titulo: t.titulo, preguntas: ids, respuestas: ids.map(() => null), dudosas: ids.map(() => false), restante: x.examen.minutos * 60, actual: 0, activo: true };
    guardar(true); location.hash = '#/simulacro';
  };
  anade(cont, cab('Exámenes oficiales DGT', { atras: '#/mas' }),
    h('div', { class: 'tarjeta' }, h('h2', null, p ? 'Preguntas de la DGT en formato de examen' : 'Practica con las preguntas de la DGT'),
      h('p', { class: 'tenue' }, p ? `${p.tests.length} exámenes con ${p.porId.size} preguntas y sus fotos${p.origen ? `. Origen: ${p.origen}` : ''}. Tienen su propia estadística: no cuentan como simulacros ni entran en tu banco de fallos.`
        : 'Las preguntas publicadas por la DGT no vienen con la app, porque solo se permite su uso personal. Si tienes el archivo de exámenes, cárgalo: se queda en este dispositivo y funciona sin conexión.'),
      p ? null : h('p', { class: 'tenue peq' }, 'También puedes hacer los test de la sede de la DGT, gratis y sin registro: elige el permiso B y pulsa «Entrar».'),
      h('div', { class: 'rejilla dos' },
        h('button', { class: 'btn' + (p ? '' : ' pri'), type: 'button', onclick: cargar }, icono('subir'), p ? 'Cargar otro archivo' : 'Cargar archivo'),
        h('a', { class: 'btn', href: URL_DGT, target: '_blank', rel: 'noopener' }, 'Test en la web de la DGT'))),
    p ? h('div', { class: 'tarjeta' }, h('h2', null, 'Exámenes'), h('ul', { class: 'lista' }, p.tests.map((t) => {
      const s = e.simulacros.filter((y) => y.oficial === t.id).pop();
      return h('li', null, h('button', { class: 'item', type: 'button', onclick: () => empezar(t) },
        h('span', { class: 'crece' }, h('div', { class: 'titulo' }, t.titulo), h('div', { class: 'sub' }, s ? `Último: ${s.fallos} ${s.fallos === 1 ? 'fallo' : 'fallos'} · ${fecha(s.ts, true)}` : `${t.preguntas.length} preguntas · sin hacer`)),
        s ? chip(s.apto ? 'APTO' : 'NO APTO', s.apto ? 'ok' : 'mal') : null, icono('flecha')));
    }))) : null,
    h('a', { class: 'btn bloque', href: '#/que-cae' }, 'Ver qué cae en el examen'),
    p ? h('p', { class: 'centro', style: 'margin-top:14px' }, h('button', { class: 'btn chico fantasma', type: 'button', onclick: async () => { if (await confirmar('Quitar los exámenes', 'Se borrará el archivo de este dispositivo. Tus resultados se conservan.', { si: 'Quitar', peligro: true })) { await O.quitarPaquete(); repintar(); } } }, 'Quitar el archivo de este dispositivo')) : null);
}

export async function queCae(cont) {
  const x = await D.indice(), r = resumen(x), rep = await O.reparto(x);
  // Prioridad: peso en los exámenes oficiales (o igual para todos si no hay datos) por lo que aún no dominas
  const filas = x.bloques.map((b) => {
    const s = r.bloques.get(b.n), peso = rep ? (rep.n.get(b.n) || 0) / rep.total : 1 / x.bloques.length;
    return { b, s, peso, falta: peso * (1 - (s.preg ? s.dominadas / s.preg : 0)) };
  }).sort((p, q) => (q.falta - p.falta) || (p.b.n - q.b.n));
  anade(cont, cab('Qué cae en el examen', { atras: '#/mas' }),
    h('div', { class: 'tarjeta' },
      h('p', null, `El examen tiene ${x.examen.preguntas} preguntas sobre las 16 materias que fija el Reglamento General de Conductores. La norma no dice cuántas caen de cada una.`),
      h('p', { class: 'tenue peq' }, rep ? `Reparto contado en ${rep.tests} ${rep.tests > 20 ? 'test publicados por la revista de la DGT entre 2017 y 2026' : 'exámenes de la DGT'} (${rep.total} preguntas). Es una orientación, no un dato oficial del examen.${rep.fiable ? ' Los simulacros usan este mismo reparto, con al menos una pregunta de cada bloque.' : ` Son pocas para fiarse: el simulacro lo usará a partir de ${O.MINIMO_REPARTO}.`}`
        : 'Aún no hay reparto: se calcula solo al cargar los exámenes oficiales. Mientras tanto, los simulacros reparten las preguntas por igual entre los diez bloques.'),
      rep ? null : h('a', { class: 'btn chico', href: '#/oficiales' }, 'Exámenes oficiales')),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Preguntas con vídeo'),
      h('p', { class: 'tenue peq' }, 'La DGT anunció en octubre de 2025 que una de las 30 preguntas irá precedida de un vídeo sobre una situación de riesgo. A fecha de la última verificación no consta que ya se aplique. Esta app no tiene vídeos: antes de presentarte, haz un test en la web de la DGT para ver el formato que esté en uso.')),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Qué estudiar primero'),
      h('p', { class: 'tenue peq' }, rep ? 'Ordenado por lo que más cae y menos dominas.' : 'Ordenado por lo que menos dominas.'),
      h('ul', { class: 'lista' }, filas.map(({ b, s, peso }) => h('li', null, h('button', { class: 'item', type: 'button', onclick: () => iniciar({ tipo: 'tema', bloque: b.n }) },
        h('span', { class: 'num' }, b.n), h('span', { class: 'crece' }, h('div', { class: 'titulo' }, b.titulo),
          h('div', { class: 'sub' }, `${rep ? `${pct(peso, 1)} % del examen · ` : ''}dominas el ${pct(s.dominadas, s.preg)} %`), barra([[pct(s.dominadas, s.preg), '']])), icono('flecha')))))),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Las 16 materias oficiales'),
      h('ol', { style: 'padding-left:1.4em' }, (x.materias || []).map(([t, n]) => h('li', { style: 'margin:6px 0' }, t, ' ', h('span', { class: 'tenue peq' }, `(${n} preguntas en la app)`)))),
      h('p', { class: 'tenue peq' }, 'Reglamento General de Conductores, anexo V.B).1. Una pregunta puede tocar varias materias. ',
        `${x.ampliacion.size} puntos de detalle que difícilmente se preguntan están marcados como ampliación: no salen en los test ni cuentan en el progreso, salvo que lo actives en Ajustes.`)));
}
