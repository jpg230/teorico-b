// Ajustes: tema, instalación, normativa verificada, traspaso de progreso, reportes y borrado. También el menú "Más" del móvil.
import { st, guardar, exportar, exportarCodigo, leerCodigo, fusionar, borrarReporte, borrarTodo, hoy, ESQUEMA } from '../store.js';
import * as D from '../data.js';
import { h, ico, cab, chip, fecha, aviso, modal, confirmar, descargarArchivo, copiar, anade } from '../ui.js';
import { aplicarTema, repintar } from '../app.js';

const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });

export async function mas(cont) {
  const e = st();
  const enlaces = [['#/simulacro', 'reloj', 'Simulacro de examen', e.simulacroEnCurso ? 'Tienes uno a medias' : 'Como el examen real'],
    ['#/oficiales', 'bandera', 'Exámenes oficiales DGT', 'Preguntas publicadas por la DGT'], ['#/que-cae', 'grafico', 'Qué cae en el examen', 'Materias y qué estudiar primero'],
    ['#/repasar', 'repasar', 'Repasar', 'Resúmenes, cifras y lo que se confunde'],
    ['#/fallos', 'fallo', 'Mis fallos', `${Object.keys(e.fallos).length} pendientes de repaso`], ['#/trampas', 'trampa', 'Modo trampas', 'Los puntos que más se confunden'],
    ['#/estadisticas', 'grafico', 'Estadísticas', 'Aciertos, cobertura y simulacros'], ['#/plan', 'plan', 'Plan de estudio', e.plan && e.plan.fechaExamen ? `Examen el ${fecha(e.plan.fechaExamen)}` : 'Pon la fecha de tu examen'],
    ['#/novedades', 'nuevo', 'Novedades normativas', 'Qué ha cambiado y qué está en tramitación'], ['#/ajustes', 'ajustes', 'Ajustes', 'Tema, traspaso de progreso, reportes']];
  anade(cont, cab('Más'), h('div', { class: 'tarjeta' }, h('ul', { class: 'lista' }, enlaces.map(([ruta, ic, t, s]) => h('li', null, h('a', { class: 'item', href: ruta },
    h('span', { class: 'num' }, icono(ic)), h('span', { class: 'crece' }, h('div', { class: 'titulo' }, t), h('div', { class: 'sub' }, s)), icono('flecha')))))));
}

export async function render(cont) {
  const [x, norma] = await Promise.all([D.indice(), D.normativa()]);
  const e = st();

  // ----- Tema -----
  const tema = (e.ajustes && e.ajustes.tema) || 'auto';
  const segTema = h('div', { class: 'segmentos', role: 'group', 'aria-label': 'Tema' }, [['auto', 'Automático'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([k, t]) =>
    h('button', { type: 'button', 'aria-pressed': tema === k ? 'true' : 'false', onclick: () => { e.ajustes = { ...e.ajustes, tema: k, ts: Date.now() }; guardar(true); aplicarTema(); repintar(); } }, t)));

  // ----- Instalación -----
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const btnInstalar = h('button', { class: 'btn pri', type: 'button', onclick: async () => { const ev = window.__instalar; if (!ev) return; ev.prompt(); await ev.userChoice.catch(() => {}); window.__instalar = null; repintar(); } }, icono('descargar'), 'Instalar la app');
  const cajaInstalar = h('div', { class: 'tarjeta' }, h('h2', null, 'Instalar'),
    instalada ? h('p', { class: 'tenue' }, 'La app está instalada en este dispositivo y funciona sin conexión.')
      : [window.__instalar ? btnInstalar : null,
        h('p', { class: 'tenue peq', style: 'margin-top:8px' }, 'En Android (Chrome): menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio». En iPhone o iPad (Safari): botón Compartir → «Añadir a pantalla de inicio». En ordenador (Chrome o Edge): icono de instalar en la barra de direcciones. Una vez cargada, funciona sin conexión.')]);

  // ----- Traspaso de progreso -----
  const exportarArchivo = () => { descargarArchivo(`teorico-b-progreso-${hoy()}.json`, JSON.stringify(exportar())); aviso('Archivo de progreso descargado'); };
  const exportarTexto = async () => {
    const codigo = await exportarCodigo();
    const ta = h('textarea', { readonly: true, 'aria-label': 'Código de progreso', style: 'font-family:ui-monospace,monospace;font-size:.8rem;min-height:160px' }); ta.value = codigo;
    modal({ titulo: 'Código de progreso', cuerpo: h('div', null, h('p', { class: 'tenue peq' }, 'Copia este código y pégalo en «Importar» en el otro dispositivo.'), ta),
      acciones: [{ texto: 'Copiar', clase: 'pri', al: async () => { aviso((await copiar(codigo)) ? 'Código copiado' : 'No se pudo copiar: selecciónalo y cópialo a mano'); return false; } }, { texto: 'Cerrar' }] });
  };
  const aplicar = (datos) => {
    const r = fusionar(datos);
    aviso(`Progreso fusionado: ${r.preguntas} preguntas, ${r.leidos} apartados, ${r.simulacros} simulacros y ${r.reportes} reportes nuevos o más recientes.`, { ms: 6000 });
    aplicarTema(); repintar();
  };
  const importarArchivo = () => {
    const inp = h('input', { type: 'file', accept: '.json,application/json,text/plain' });
    inp.addEventListener('change', async () => { const f = inp.files[0]; if (!f) return;
      try { const t = await f.text(); aplicar(t.trim().startsWith('{') ? JSON.parse(t) : await leerCodigo(t)); } catch (err) { aviso('No se pudo importar: ' + (err.message || err), { ms: 6000 }); } });
    inp.click();
  };
  const importarTexto = () => {
    const ta = h('textarea', { placeholder: 'Pega aquí el código (empieza por TB1.)', 'aria-label': 'Código de progreso' });
    modal({ titulo: 'Importar con código', cuerpo: h('div', null, h('p', { class: 'tenue peq' }, 'El progreso importado se fusiona con el de este dispositivo: no lo pisa. En cada pregunta se conserva el dato más reciente.'), ta),
      acciones: [{ texto: 'Cancelar' }, { texto: 'Importar', clase: 'pri', al: async () => { try { aplicar(await leerCodigo(ta.value)); } catch (err) { aviso('Código no válido: ' + (err.message || err), { ms: 6000 }); return false; } } }] });
  };

  // ----- Reportes -----
  const etiqueta = (r) => (r.tipo === 'pregunta' ? `Pregunta ${r.ref}` : r.tipo === 'apartado' ? `Apartado ${r.ref}${x.aptPorId.has(r.ref) ? ` · ${x.aptPorId.get(r.ref).titulo}` : ''}` : `Señal ${r.ref}`);
  const exportarReportes = () => {
    const lineas = ['# Reportes de Teórico B', `Exportado: ${fecha(Date.now())} · contenido versión ${x.version}`, ''];
    for (const r of e.reportes) lineas.push(`- [${fecha(r.ts, true)}] ${etiqueta(r)}: ${r.nota || '(sin nota)'}`);
    descargarArchivo(`teorico-b-reportes-${hoy()}.md`, lineas.join('\n'), 'text/markdown');
  };
  const cajaReportes = h('div', { class: 'tarjeta' }, h('div', { class: 'fila entre' }, h('h2', { style: 'margin:0' }, `Reportes (${e.reportes.length})`),
    e.reportes.length ? h('button', { class: 'btn chico', type: 'button', onclick: exportarReportes }, icono('descargar'), 'Exportar') : null),
    e.reportes.length ? h('ul', { class: 'lista', style: 'margin-top:8px' }, e.reportes.slice().reverse().map((r) => h('li', null, h('div', { class: 'item', style: 'cursor:default' },
      h('span', { class: 'crece' }, h('div', { class: 'titulo' }, r.tipo === 'apartado' ? h('a', { href: `#/temario/${r.ref}` }, etiqueta(r)) : etiqueta(r)), h('div', { class: 'sub' }, `${fecha(r.ts, true)} · ${r.nota || 'sin nota'}`)),
      h('button', { class: 'icono-btn', type: 'button', 'aria-label': 'Borrar reporte', onclick: () => { borrarReporte(r.id); repintar(); }, html: ico.x })))))
      : h('p', { class: 'tenue peq', style: 'margin-top:8px' }, 'Cuando una pregunta, un apartado o una señal te parezca dudoso, usa el botón «Reportar». Aquí verás la lista y podrás exportarla.'));

  // ----- Normativa -----
  const cajaNorma = h('div', { class: 'tarjeta' }, h('h2', null, `Normativa verificada a fecha ${fecha(x.verificada)}`),
    h('p', { class: 'tenue peq' }, `Examen: ${x.examen.preguntas} preguntas, ${x.examen.minutos} minutos, máximo ${x.examen.fallosMax} fallos. Todo el contenido es de redacción propia a partir de los textos consolidados del BOE y de material publicado por la DGT.`),
    h('details', { class: 'pleg' }, h('summary', null, h('span', { class: 'crece' }, 'Normas utilizadas'), icono('flecha')),
      h('ul', { class: 'lista' }, (norma.normas || []).map((n) => h('li', null, h('div', { class: 'item', style: 'cursor:default' }, h('span', { class: 'crece' },
        h('div', { class: 'titulo' }, n.url ? h('a', { href: n.url, target: '_blank', rel: 'noopener' }, n.titulo) : n.titulo),
        h('div', { class: 'sub' }, `${n.abrev ? n.abrev + ' · ' : ''}${n.ultimaModificacion ? 'última modificación: ' + n.ultimaModificacion : ''}`))))))),
    h('p', { style: 'margin-top:10px' }, h('a', { href: '#/novedades' }, 'Ver novedades normativas')));

  anade(cont, cab('Ajustes', { atras: '#/mas' }),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Aspecto'), segTema),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Contenido'),
      h('label', { class: 'interruptor' }, h('input', { type: 'checkbox', checked: x.conAmpliacion, onchange: (ev) => { e.ajustes = { ...e.ajustes, ampliacion: ev.target.checked, ts: Date.now() }; guardar(true); location.reload(); } }),
        h('span', null, 'Incluir la ampliación ', h('span', { class: 'tenue' }, `(${x.ampliacion.size} puntos de detalle que difícilmente se preguntan)`)))),
    cajaInstalar,
    h('div', { class: 'tarjeta' }, h('h2', null, 'Pasar el progreso a otro dispositivo'),
      h('p', { class: 'tenue peq' }, 'No hay cuentas ni servidor: tu progreso vive en este dispositivo. Para llevarlo a otro, expórtalo aquí e impórtalo allí. Importar fusiona: nunca borra lo que ya tienes.'),
      h('div', { class: 'rejilla dos' },
        h('button', { class: 'btn', type: 'button', onclick: exportarArchivo }, icono('descargar'), 'Exportar archivo'),
        h('button', { class: 'btn', type: 'button', onclick: exportarTexto }, icono('copiar'), 'Exportar código'),
        h('button', { class: 'btn', type: 'button', onclick: importarArchivo }, icono('subir'), 'Importar archivo'),
        h('button', { class: 'btn', type: 'button', onclick: importarTexto }, icono('subir'), 'Importar código'))),
    cajaReportes, cajaNorma,
    h('div', { class: 'tarjeta' }, h('h2', null, 'Datos y versión'),
      h('p', { class: 'tenue peq' }, `Contenido versión ${x.version} · ${x.puntos.length} puntos del mapa, ${x.apartados.length} apartados y ${x.preg.length} preguntas · esquema de datos v${ESQUEMA}.`),
      h('div', { class: 'fila envuelve' },
        h('button', { class: 'btn chico', type: 'button', onclick: async () => { if (window.__sw) { await window.__sw.update().catch(() => {}); aviso(window.__sw.waiting || window.__sw.installing ? 'Hay una versión nueva: pulsa Actualizar.' : 'Ya tienes la última versión.'); } else aviso('Sin conexión con el servidor.'); } }, 'Buscar actualización'),
        h('button', { class: 'btn chico peligro', type: 'button', onclick: async () => { if (await confirmar('Borrar todo el progreso', 'Se borrarán respuestas, fallos, apartados leídos, simulacros y reportes de este dispositivo. Exporta antes si quieres conservarlos.', { si: 'Borrar todo', peligro: true })) { borrarTodo(); aplicarTema(); aviso('Progreso borrado'); repintar(); } } }, 'Borrar mi progreso'))));
  const alInstalable = () => repintar();
  window.addEventListener('instalable', alInstalable, { once: true });
  return () => window.removeEventListener('instalable', alInstalable);
}
export { chip };
