import sys, re, collections
import xml.etree.ElementTree as ET
p = sys.argv[1]
root = ET.parse(p).getroot()
texto = root.find('.//texto')
tags = collections.Counter()
classes = collections.Counter()
tipos = collections.Counter()
nb = 0; multi = 0; fut = 0
for b in texto.findall('bloque'):
    nb += 1
    tipos[b.get('tipo')] += 1
    vs = b.findall('version')
    if len(vs) > 1: multi += 1
    for v in vs:
        if v.get('fecha_vigencia','0') > '20261222': fut += 1; print('FUTURA', b.get('id'), b.get('titulo'), v.attrib)
        for e in v.iter():
            tags[e.tag] += 1
            if e.get('class'): classes[e.tag+'.'+e.get('class')] += 1
print(nb, 'bloques', multi, 'con varias versiones', fut, 'futuras')
print(tipos)
print(tags)
print(classes.most_common(60))
# last modification dates
mods = collections.Counter()
for b in texto.findall('bloque'):
    vs = b.findall('version')
    v = vs[-1]
    mods[(v.get('fecha_publicacion'), v.get('id_norma'))] += 1
for k in sorted(mods, reverse=True)[:12]: print(k, mods[k])
