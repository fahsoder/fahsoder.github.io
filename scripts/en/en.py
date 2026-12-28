"""Gera a versao em ingles do site em /en/ a partir das paginas em portugues.
Uso: python scripts/en/en.py      (rodar depois de mudar qualquer texto do site)
Traducoes: dic.json (texto das paginas) e js.txt (texto escrito pelos scripts). Se faltar traducao, lista o que falta e termina com erro.
Se um texto mudar, ponha a nova linha "portugues": "ingles" no dic.json."""
import datetime, html, json, posixpath, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from seg import trechos
from lista import paginas
A = pathlib.Path(__file__).resolve().parent; R = A.parents[1]; DOM = "https://omurloc.com.br"
DIC = json.load(open(A / "dic.json", encoding="utf-8"))
JS = dict(l.split("|") for l in (A / "js.txt").read_text(encoding="utf-8").splitlines() if l)
falta = {}
def rel(p): r = p.relative_to(R).parent.as_posix(); return "" if r == "." else r + "/"
PAG = {rel(p) for p in paginas()}
def gera(p):
    r = rel(p); s = p.read_text(encoding="utf-8"); cima = "../" * (r.count("/") + 1)
    def f(t):
        if t not in DIC: falta.setdefault(t, r or "inicio"); return t
        return DIC[t]
    s = re.sub(r"<option>([^<]+)</option>", lambda m: f'<option value="{m[1].strip()}">{m[1]}</option>', s)   # o valor continua em portugues (os scripts usam)
    s = trechos(s, f, f)
    s = re.sub(r'(<meta (?:name|property)="(?:description|og:title|og:description)" content=")([^"]*)(")', lambda m: m[1] + html.escape(f(html.unescape(m[2]))) + m[3], s)
    # enderecos relativos: paginas continuam dentro de /en/, arquivos voltam para a raiz do site
    def end(m):
        u = m[3]
        if not u and m[2] != "data-root" or re.match(r"[a-z]+:|//|#|/|\?|\$", u): return m[0]
        cam, x = re.match(r"([^?#]*)(.*)", u).groups(); alvo = posixpath.normpath("/" + r + cam)[1:]
        if m[2] != "data-root" and (alvo + "/" if alvo else "") in PAG: return m[0]
        if alvo.rstrip("/") == "membros": return m[1] + posixpath.relpath("/armory", "/" + r).rstrip("/") + '/#membro"'
        return m[1] + cima + alvo + ("/" if alvo and cam.endswith("/") else "") + x + '"'
    s = re.sub(r'(\s(href|src|poster|data-root)=")([^"]*)"', end, s)
    s = s.replace('murloc-janela.webp?v=140', 'murloc-janela-en.webp?v=140')   # imagem do addon com a janela em ingles
    s = s.replace('<html lang="pt-BR"', '<html lang="en"', 1).replace('content="pt_BR"', 'content="en_US"')
    s = s.replace(f'rel="canonical" href="{DOM}/{r}"', f'rel="canonical" href="{DOM}/en/{r}"').replace(f'og:url" content="{DOM}/{r}"', f'og:url" content="{DOM}/en/{r}"')
    s = s.replace('"inLanguage":"pt-BR"', '"inLanguage":"en"').replace(f'"@id":"{DOM}/#site","url":"{DOM}/"', f'"@id":"{DOM}/en/#site","url":"{DOM}/en/"').replace("Guias, classes, talentos, profissões e addons do WoW Forever, em português.", "WoW Forever guides, classes, talents, professions and addons.")
    tag = f'  <script src="{cima}en/i18n.js"></script>\n' + (f'  <script src="{cima}en/textos.js"></script>\n' if r in ("armory/", "guias/", "profissoes/") else "")
    s = s.replace("</head>", tag + "</head>", 1)
    d = R / "en" / r / "index.html"; d.parent.mkdir(parents=True, exist_ok=True); d.write_text(s, encoding="utf-8", newline="\n")
def main():
    for p in paginas(): gera(p)
    m = (A / "motor.js").read_text(encoding="utf-8")
    j = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    (R / "en/i18n.js").write_text(m.replace("/*DIC*/{}", j(JS)), encoding="utf-8", newline="\n")
    (R / "en/textos.js").write_text("// GERADO por scripts/en/en.py\nMT.dic(" + j({k: v for k, v in DIC.items() if k != v and k not in JS and "<1>" not in k}) + ");\n", encoding="utf-8", newline="\n")
    # sitemap: cada pagina em portugues ganha a irma em ingles
    sm = R / "sitemap.xml"; x = sm.read_text(encoding="utf-8"); x = re.sub(r"  <url><loc>" + DOM + r"/en/.*?</url>\r?\n", "", x); h = datetime.date.today().isoformat()
    x = x.replace("</urlset>", "".join(f"  <url><loc>{DOM}/en/{u}</loc><lastmod>{h}</lastmod></url>\n" for u in re.findall(r"<loc>" + DOM + r"/(.*?)</loc>", x)) + "</urlset>")
    sm.write_text(x, encoding="utf-8")
    print(len(PAG), "paginas em /en/")
    if falta:
        print("SEM TRADUCAO:"); [print(" ", o, "|", t) for t, o in falta.items()]; sys.exit(1)
if __name__ == "__main__": main()
