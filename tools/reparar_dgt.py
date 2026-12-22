"""Sustituye las páginas de www.dgt.es que el 22/12/2026 devolvían spam inyectado (texto en tailandés) por su copia en
web.archive.org (Wayback Machine). Las que no tengan copia limpia se eliminan de /fuentes/dgt/web.
Uso: python -I -X utf8 tools/reparar_dgt.py fuentes/dgt/web 20261222"""
import sys, re, html, os, time, json, subprocess
OUT, HOY = sys.argv[1], sys.argv[2]
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
def get(url):
    r = subprocess.run(["curl", "-sS", "-L", "--compressed", "--connect-timeout", "20", "--max-time", "90", "-A", UA, url], capture_output=True)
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
def spam(t): return len(re.findall(r"[\u0E00-\u0E7F]", t)) > 20 or len(re.findall(r"(?i)casino|slot|gacor|togel|jili", t)) > 2
def legible(t):
    # Texto en español de verdad: sin caracteres de sustitución y con palabras corrientes
    return t.count("\ufffd") < 5 and len(re.findall(r"(?i)\b(de|la|que|el|en|los|para|con)\b", t)) > 40
idx = json.load(open(os.path.join(OUT, "_indice.json"), encoding="utf-8"))
nuevo, informe = [], []
for e in idx:
    p = os.path.join(OUT, e["fichero"])
    if not os.path.exists(p): continue
    t = open(p, encoding="utf-8", errors="replace").read()
    if not spam(t) and (legible(t) or "archivo" not in e): nuevo.append(e); continue
    url = e["url"]
    ok = False
    # Copias más recientes primero; se retrocede si la copia también tiene spam
    for marca in ("20260601", "20251201", "20250601", "20241201", "20240601"):
        s = get("https://web.archive.org/web/%sid_/%s" % (marca, url))
        time.sleep(1.5)
        tt = texto(s)
        if len(tt) > 400 and not spam(tt) and legible(tt) and "Wayback Machine" not in tt[:300]:
            open(p, "w", encoding="utf-8").write("# Fuente DGT: %s\nCopia archivada en web.archive.org (instantánea más próxima a %s), porque el %s la página original devolvía contenido ajeno a la DGT.\nDescargado: %s\n\n%s\n" % (url, marca, HOY, HOY, tt))
            e["caracteres"] = len(tt); e["archivo"] = marca; nuevo.append(e); informe.append(("RECUPERADA", marca, e["fichero"], len(tt))); ok = True; break
    if not ok:
        os.remove(p); informe.append(("ELIMINADA", "", e["fichero"], 0))
    print(informe[-1], flush=True)
json.dump(nuevo, open(os.path.join(OUT, "_indice.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
# Ficheros con spam que no estén en el índice
for f in os.listdir(OUT):
    if f.endswith(".md") and spam(open(os.path.join(OUT, f), encoding="utf-8", errors="replace").read()):
        os.remove(os.path.join(OUT, f)); print("ELIMINADA (sin índice)", f)
print("RECUPERADAS", sum(1 for i in informe if i[0] == "RECUPERADA"), "ELIMINADAS", sum(1 for i in informe if i[0] == "ELIMINADA"))
