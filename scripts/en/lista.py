import glob, json, re, sys, pathlib
from seg import trechos
R = pathlib.Path(__file__).resolve().parents[2]
def paginas(): return [p for p in sorted(R.glob("**/index.html")) if not str(p.relative_to(R)).split("\\")[0].split("/")[0] in ("en", "de", "es", ".git", "membros")]
if __name__ == "__main__":
    vis = {}
    for p in paginas():
        s = p.read_text(encoding="utf-8"); n = str(p.relative_to(R).parent).replace("\\", "/")
        novo = trechos(s, lambda t: (vis.setdefault(t, n), t)[1], lambda t: (vis.setdefault(t, n), t)[1])
        for m in re.findall(r'<meta (?:name|property)="(?:description|og:title|og:description)" content="([^"]*)"', s): vis.setdefault(__import__("html").unescape(m), n)
        if re.sub(r"\s+|&#x27;|&quot;|'|\"", "", novo) != re.sub(r"\s+|&#x27;|&quot;|'|\"", "", s): print("NAO IDENTICA", n)
    json.dump(vis, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(len(vis), sum(map(len, vis)))
    from collections import Counter; print(Counter(vis.values()))
