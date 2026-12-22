"""Descarga páginas de contenido de www.dgt.es (material publicado por la DGT) y guarda su texto en /fuentes/dgt/web/*.md
Uso: python -I -X utf8 tools/descargar_dgt.py <dir_salida> <fecha>"""
import sys, re, html, os, time, json, subprocess, urllib.parse
OUT, HOY = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
BASE = "https://www.dgt.es"
PREF = ("/muevete-con-seguridad/", "/nuestros-servicios/permisos-de-conducir/", "/nuestros-servicios/tu-vehiculo/", "/nuestros-servicios/multas-y-sanciones/", "/nuestros-servicios/atencion-a-victimas/informacion-en-caso-de-accidente/")
SKIP = ("seguridad-vial-laboral", "conduce-en-el-extranjero", "consejos-extranjeros", "dgt-3.0", "forma-parte", "llamadas-a-revision", "marco-pruebas", "registro-nacional")
seeds = ["/muevete-con-seguridad/conoce-las-normas-de-trafico/", "/inicio/", "/nuestros-servicios/conoce-todos-los-tramites/", "/.galleries/enlaces/campanas/real-decreto-vulnerables.html"]
def get(url):
    r = subprocess.run(["curl", "-sS", "-L", "--connect-timeout", "20", "--max-time", "60", "-A", UA, url], capture_output=True)
    return r.stdout.decode("utf-8", "replace")
def texto(s):
    m = re.search(r"<main.*?</main>", s, re.S)
    t = m.group(0) if m else s
    t = re.sub(r"<script.*?</script>|<style.*?</style>|<nav.*?</nav>|<!--.*?-->", "", t, flags=re.S)
    t = re.sub(r"<(h[1-6])[^>]*>", "\n\n## ", t); t = re.sub(r"<li[^>]*>", "\n- ", t)
    t = re.sub(r"</(p|div|h[1-6]|tr|ul|ol|table|section)>", "\n", t); t = re.sub(r"<br\s*/?>", "\n", t)
    t = re.sub(r"</t[dh]>", " | ", t)
    t = html.unescape(re.sub(r"<[^>]+>", "", t))
    t = re.sub(r"[ \t\xa0]+", " ", t); t = re.sub(r"\n\s*\n\s*", "\n\n", t)
    return t.strip()
seen, queue, idx = set(), list(seeds), []
while queue and len(seen) < 400:
    p = queue.pop(0)
    if p in seen: continue
    seen.add(p)
    s = get(BASE + p)
    time.sleep(0.4)
    for h in re.findall(r'href="([^"#?]+)"', s):
        if h.startswith(BASE): h = h[len(BASE):]
        if h.startswith(PREF) and not any(k in h for k in SKIP) and not re.search(r"\.(pdf|jpg|png|zip|docx?)$", h, re.I) and h not in seen:
            queue.append(h)
    if not (p.startswith(PREF) or 'real-decreto-vulnerables' in p): continue
    t = texto(s)
    if len(t) < 400: continue
    name = re.sub(r"[^a-zA-Z0-9]+", "_", p.strip("/"))[-120:] + ".md"
    open(os.path.join(OUT, name), "w", encoding="utf-8").write("# Fuente DGT: %s%s\nDescargado: %s\n\n%s\n" % (BASE, p, HOY, t))
    idx.append({"url": BASE + p, "fichero": name, "caracteres": len(t)})
    print(len(idx), p, len(t), flush=True)
json.dump(idx, open(os.path.join(OUT, "_indice.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("TOTAL", len(idx))
