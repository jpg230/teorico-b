import sys
import xml.etree.ElementTree as ET
root = ET.parse(sys.argv[1]).getroot()
lo, hi = int(sys.argv[2]), int(sys.argv[3])
for i, b in enumerate(root.find('.//texto').findall('bloque')):
    if i < lo or i > hi: continue
    vs = b.findall('version')
    last = vs[-1]
    n = sum(1 for _ in last.iter())
    first = ''
    for e in last.iter('p'):
        first = (''.join(e.itertext()))[:70]; break
    print(i, dict(b.attrib), '|', [(v.get('id_norma')[-10:], v.get('fecha_publicacion'), v.get('fecha_vigencia')) for v in vs], '| elems', n, '|', first)
