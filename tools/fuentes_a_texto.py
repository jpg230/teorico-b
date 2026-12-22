"""Convierte los XML consolidados del BOE (/fuentes/boe/*.texto.xml) en texto legible,
un fichero .md por norma, con la versión vigente de cada bloque y la norma que lo modificó por última vez.
Uso: python -I tools/fuentes_a_texto.py <dir_fuentes_boe> <fecha_hoy AAAAMMDD>"""
import sys, os, re, json
import xml.etree.ElementTree as ET

ALIAS = {'BOE-A-2015-11722':'LSV','BOE-A-2003-23514':'RGC','BOE-A-2009-9481':'RGCOND','BOE-A-1999-1826':'RGV','BOE-A-2017-12841':'ITV','BOE-A-2004-18911':'LRCSCVM','BOE-A-2008-14915':'RSO','BOE-A-2021-4194':'AUXILIO','BOE-A-2022-22689':'ZBE','BOE-A-1995-25444':'CP'}

def txt(e):
    """texto plano de un elemento, con imágenes como [IMG:src]"""
    out = []
    def rec(x):
        if x.tag == 'img':
            out.append('[IMG:%s]' % (x.get('src') or ''))
        if x.tag == 'br':
            out.append(' / ')
        if x.text: out.append(x.text)
        for c in x:
            rec(c)
            if c.tail: out.append(c.tail)
    rec(e)
    return re.sub(r'\s+', ' ', ''.join(out)).strip()

def render(e, lines, depth=0):
    tag = e.tag
    if tag == 'p':
        c = e.get('class') or ''
        t = txt(e)
        if not t: return
        if c == 'articulo': lines.append('\n### ' + t + '\n')
        elif c in ('titulo_num','titulo_tit','titulo','libro','capitulo_num','capitulo_tit','capitulo','seccion','subseccion','anexo_num','anexo_tit','anexo'):
            lines.append('\n**' + t + '**\n')
        elif c.startswith('nota_pie'): lines.append('> [Nota BOE] ' + t)
        else: lines.append(t)
    elif tag == 'table':
        lines.append('')
        for tr in e.iter('tr'):
            cells = [txt(td) for td in tr if td.tag in ('td','th')]
            lines.append('| ' + ' | '.join(cells) + ' |')
        lines.append('')
    elif tag == 'blockquote' and (e.get('class') or '') == 'sangrado':
        for c in e: render(c, lines, depth)   # sangrado: contenido vigente normal, no es nota
    elif tag == 'blockquote':
        sub = []
        for c in e: render(c, sub, depth+1)
        for s in sub: lines.append('> ' + s if s.strip() else s)
    elif tag == 'img':
        lines.append('[IMG:%s]' % (e.get('src') or ''))
    else:
        if e.text and e.text.strip(): lines.append(e.text.strip())
        for c in e: render(c, lines, depth)

def main():
    d, hoy = sys.argv[1], sys.argv[2]
    resumen = {}
    for f in sorted(os.listdir(d)):
        if not f.endswith('.texto.xml'): continue
        idn = f.replace('.texto.xml','')
        root = ET.parse(os.path.join(d, f)).getroot()
        meta = ET.parse(os.path.join(d, idn + '.metadatos.xml')).getroot()
        titulo = meta.findtext('.//titulo'); act = meta.findtext('.//fecha_actualizacion')
        lines = ['# ' + titulo, '', 'Identificador: %s · Texto consolidado BOE · actualizado en BOE: %s · descargado: %s' % (idn, act, hoy), '']
        ult = ('0','')
        indice = []
        caducados = []
        corta = False
        for b in root.find('.//texto').findall('bloque'):
            vs = b.findall('version')
            vig = [v for v in vs if (v.get('fecha_vigencia') or v.get('fecha_publicacion') or '0') <= hoy]
            fut = [v for v in vs if v not in vig]
            v = vig[-1] if vig else vs[-1]
            if b.get('tipo') in ('preambulo','firma'): continue
            if idn == 'BOE-A-2004-18911' and (corta or (b.get('id') or '').startswith('an')):
                corta = True; continue   # se omite el anexo (baremo de indemnizaciones)
            if idn == 'BOE-A-1995-25444':
                t = (b.get('titulo') or '')
                if not re.match(r'Artículo (142|142 bis|152|152 bis|195|379|380|381|382|382 bis|383|384|385|385 bis|385 ter)$', t): continue
            cad = b.get('fecha_caducidad')
            if cad and cad <= hoy:
                caducados.append(b.get('id')); continue
            pub = v.get('fecha_publicacion') or ''
            if pub > ult[0]: ult = (pub, v.get('id_norma'))
            lines.append('\n<!-- bloque id=%s tipo=%s | versión de %s (publicada %s, vigente desde %s) | versiones: %d%s -->' % (
                b.get('id'), b.get('tipo'), v.get('id_norma'), pub, v.get('fecha_vigencia'), len(vs),
                ' | HAY VERSIÓN FUTURA NO VIGENTE' if fut else ''))
            start = len(lines)
            for c in v: render(c, lines)
            indice.append({'id': b.get('id'), 'titulo': b.get('titulo'), 'norma_version': v.get('id_norma'), 'publicada': pub, 'vigente_desde': v.get('fecha_vigencia'), 'n_versiones': len(vs)})
        out = os.path.join(d, '..', ALIAS.get(idn, idn) + '.md')
        open(out, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
        json.dump(indice, open(os.path.join(d, idn + '.indice.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        resumen[idn] = {'titulo': titulo, 'actualizado_boe': act, 'ultima_modificacion_publicada': ult[0], 'ultima_modificacion_norma': ult[1], 'lineas': len(lines)}
        print(idn, len(lines), 'lineas', ult, 'bloques caducados omitidos:', len(caducados))
    json.dump(resumen, open(os.path.join(d, 'resumen.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
main()
