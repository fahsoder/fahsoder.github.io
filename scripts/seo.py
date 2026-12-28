"""Padroniza o SEO de todas as paginas para o dominio oficial (idempotente).
canonical + og:url + og:image absoluta + og:site_name/locale + twitter:card; JSON-LD (WebSite) na home."""
import re, json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
DOM = "https://omurloc.com.br"
IMG = DOM + "/assets/og.jpg"
# CSP leve (so o que nao quebra anuncios/fontes/YouTube): sem plugins, sem <base> falso, formularios so para o proprio site
CSP = '<meta http-equiv="Content-Security-Policy" content="object-src \'none\'; base-uri \'self\'; form-action \'self\'" />'
for f in sorted(R.rglob("index.html")):
    rel = f.relative_to(R).parent.as_posix()
    if rel.startswith((".git", "node_modules", "membros/prints")) or rel.split("/")[0] in ("en", "de", "es"): continue   # traducoes: geradas por scripts/en/en.py
    url = DOM + "/" + ("" if rel == "." else rel + "/")
    s = f.read_text(encoding="utf-8")
    h0, h1 = s.index("<head>"), s.index("</head>")
    head = s[h0:h1]
    alvo = DOM + "/armory/" if rel == "membros" else url   # membros so redireciona para a Armory
    head = re.sub(r'\s*<meta http-equiv="Content-Security-Policy"[^>]*>', "", head)
    head = head.replace("<head>", "<head>\n  " + CSP, 1)
    head = re.sub(r'\s*<link rel="canonical"[^>]*>', "", head)
    head = re.sub(r'\s*<link rel="alternate" hreflang[^>]*>', "", head)
    head = re.sub(r'\s*<meta property="og:(url|image|site_name|locale)"[^>]*>', "", head)
    head = re.sub(r'\s*<meta name="twitter:[a-z:]+"[^>]*>', "", head)
    head = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', "", head, flags=re.S)
    extra = [f'  <link rel="canonical" href="{alvo}" />', f'  <meta property="og:url" content="{alvo}" />', f'  <meta property="og:image" content="{IMG}" />',
             '  <meta property="og:site_name" content="O MURLOC" />', '  <meta property="og:locale" content="pt_BR" />',
             '  <meta name="twitter:card" content="summary_large_image" />', f'  <meta name="twitter:image" content="{IMG}" />']
    if rel != "membros":
        irma = lambda l: DOM + f"/{l}/" + ("" if rel == "." else rel + "/")
        extra += [f'  <link rel="alternate" hreflang="{l}" href="{u}" />' for l, u in (("pt-BR", url), ("en", irma("en")), ("de", irma("de")), ("es", irma("es")), ("x-default", url))]
    if not re.search(r'<meta property="og:type"', head): extra.append('  <meta property="og:type" content="website" />')
    if rel == ".":
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "WebSite", "@id": DOM + "/#site", "url": DOM + "/", "name": "O MURLOC", "inLanguage": "pt-BR",
             "description": "Guias, classes, talentos, profissões e addons do WoW Forever, em português.", "publisher": {"@id": DOM + "/#canal"}},
            {"@type": "Organization", "@id": DOM + "/#canal", "name": "O MURLOC", "url": DOM + "/", "logo": DOM + "/assets/icone.png",
             "sameAs": ["https://www.youtube.com/@omurloc"]}]}
        extra.append('  <script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False, separators=(",", ":")) + "</script>")
    head = head.rstrip() + "\n" + "\n".join(extra) + "\n"
    novo = s[:h0] + head + s[h1:]
    if novo != s: f.write_text(novo, encoding="utf-8"); print("ok", rel)
