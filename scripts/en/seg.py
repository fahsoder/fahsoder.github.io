"""Quebra o HTML em trechos traduziveis: blocos separam, tags de linha (a, b, i...) viram <1>..</1>."""
import re, html
INLINE = {"a", "b", "strong", "em", "i", "code", "br", "u", "sup", "small", "span"}
ATTR = {"alt", "title", "placeholder", "aria-label", "data-nome", "data-info"}
TOK = re.compile(r"(<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<svg\b.*?</svg>|<[^>]+>)", re.S)
LETRA = re.compile(r"[A-Za-zÀ-ÿ]{2}")
def nome(t):
    m = re.match(r"</?([a-zA-Z0-9]+)", t); return m.group(1).lower() if m else ""
def trechos(src, f, fattr):
    """f(texto)->texto para cada trecho; fattr(texto)->texto para atributos. Devolve o HTML trocado."""
    out, run = [], []
    def fecha():
        # pontas so com tags ficam fora do trecho
        a, b = 0, len(run)
        while a < b and (run[a][0] or not LETRA.search(html.unescape(run[a][1]))) and not (not run[a][0] and run[a][1].strip()): a += 1
        while b > a and (run[b-1][0] or not run[b-1][1].strip()): b -= 1
        for t, x in run[:a]: out.append(x)
        meio, dep = run[a:b], run[b:]
        # tag aberta fora do trecho e fechada dentro (ou o contrario): devolve sem mexer na ordem, so troca texto a texto
        saldo, ok = 0, True
        for t, x in meio:
            if t and nome(x) != "br" and not x.endswith("/>"):
                saldo += -1 if x.startswith("</") else 1
                if saldo < 0: ok = False
        if meio and any(not t and LETRA.search(html.unescape(x)) for t, x in meio):
            if ok and saldo == 0 and any(t for t, x in meio):
                tags, txt, pilha, n = {}, "", [], 0
                for t, x in meio:
                    if not t: txt += html.unescape(x)
                    elif x.startswith("</"): k = pilha.pop(); tags[f"</{k}>"] = x; txt += f"</{k}>"
                    else:
                        n += 1
                        if nome(x) == "br" or x.endswith("/>"): tags[f"<{n}/>"] = x; txt += f"<{n}/>"
                        else: pilha.append(n); tags[f"<{n}>"] = x; txt += f"<{n}>"
                e0 = re.match(r"\s*", txt).group(); e1 = re.search(r"\s*$", txt).group()
                r = f(re.sub(r"\s+", " ", txt.strip()))
                p = re.split(r"(</?\d+/?>)", r)
                out.append(e0 + "".join(tags.get(z, html.escape(z, quote=False)) for z in p) + e1)
            else:
                for t, x in meio:
                    if t or not LETRA.search(html.unescape(x)): out.append(x); continue
                    u = html.unescape(x); e0 = re.match(r"\s*", u).group(); e1 = re.search(r"\s*$", u).group()
                    out.append(e0 + html.escape(f(re.sub(r"\s+", " ", u.strip())), quote=False) + e1)
        else:
            for t, x in meio: out.append(x)
        for t, x in dep: out.append(x)
        run.clear()
    def atr(t):
        def g(m):
            if m.group(1).lower() not in ATTR or not LETRA.search(m.group(2)): return m.group(0)
            return f'{m.group(1)}="{html.escape(fattr(html.unescape(m.group(2))))}"'
        return re.sub(r'([a-zA-Z-]+)="([^"]*)"', g, t)
    for p in TOK.split(src):
        if not p: continue
        if p.startswith("<"):
            if p[:2] in ("<!",) or re.match(r"<(script|style|svg)\b", p): fecha() if nome(p) != "svg" else None; (out if nome(p) != "svg" else out).append(p) if nome(p) != "svg" else run.append((True, p)); continue
            p = atr(p)
            if nome(p) in INLINE: run.append((True, p))
            else: fecha(); out.append(p)
        else: run.append((False, p))
    fecha(); return "".join(out)
