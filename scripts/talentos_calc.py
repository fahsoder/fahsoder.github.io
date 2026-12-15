# -*- coding: utf-8 -*-
"""Converte o link de build do Wowhead no hash da nossa calculadora (/talentos/calculadora/#c=..&n=..&p=..).
Mesmas regras da calculadora.js: pontos <= max, 5 pontos por linha acima na arvore, talento pai completo."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent
_A = None


def arvores():
    global _A
    if _A is None:
        _A = json.load(open(R / "data" / "arvores.json", encoding="utf-8"))["classes"]
    return _A


def converte(classe, link, pontos=""):
    """Devolve (hash, erro). hash = 'c=..&n=..&p=..' ou None."""
    A = arvores(); nomes = list(A)
    if classe not in A: return None, "classe sem arvore"
    m = re.search(r"talent-calc/[a-z-]+/([^/?#]+)", link or "")
    if not m: return None, "sem link do Wowhead"
    segs = [s.split("_")[0] for s in m.group(1).split("-")]
    especs = A[classe]["especs"]
    if len(segs) > len(especs): return None, "formato inesperado"
    letras = re.sub(r"^[A-Za-z]+", "", segs[0])
    alvo = [int(x) for x in re.findall(r"\d+", pontos.split("(")[0])] if pontos else []
    erro = "sem opcao valida"
    # o inicio do link tem um prefixo de versao (ex. 'v', 'vkndmh', 'v2'); as vezes sobra 1 digito de prefixo: testa as duas leituras
    for primeira in (letras, letras[1:]):
        trio = [primeira] + segs[1:]
        if not all(re.fullmatch(r"\d*", x) for x in trio): erro = "formato inesperado"; continue
        trio += [""] * (len(especs) - len(trio))
        h, erro2 = _valida(classe, especs, trio, alvo)
        if h: return h, None
        erro = erro2
    return None, erro


def _valida(classe, especs, segs, alvo):
    A = arvores(); nomes = list(A)
    pts = {}
    for e, sg in zip(especs, segs):
        nos = sorted(e["nos"], key=lambda n: (n["l"], n["c"]))
        if len(sg) > len(nos): return None, f"{e['nome']}: {len(sg)} digitos para {len(nos)} talentos"
        for n, d in zip(nos, sg): pts[n["id"]] = int(d)
    if len(alvo) >= len(especs):
        for e, ev in zip(especs, alvo):
            if sum(pts.get(n["id"], 0) for n in e["nos"]) != ev: return None, f"soma de {e['nome']} nao bate com {ev}"
    for e in especs:
        por = {n["id"]: n for n in e["nos"]}
        for n in e["nos"]:
            v = pts.get(n["id"], 0)
            if v > n["max"]: return None, f"{n['nome']}: {v} > max {n['max']}"
            if v > 0:
                acima = sum(pts.get(x["id"], 0) for x in e["nos"] if x["l"] < n["l"])
                if acima < (n["l"] - 1) * 5: return None, f"{n['nome']}: faltam pontos acima"
                if n.get("req") and pts.get(n["req"], 0) < por[n["req"]]["max"]: return None, f"{n['nome']}: pai incompleto"
    total = sum(pts.values())
    if total > 51: return None, f"{total} pontos (max 51)"
    saida = "".join(str(pts.get(n["id"], 0)) for e in especs for n in e["nos"])
    return f"c={nomes.index(classe)}&n={min(60, total + 9)}&p={saida}", None


if __name__ == "__main__":
    t = json.load(open(R / "data" / "talentos.json", encoding="utf-8")); ok = 0; falhas = []
    for cl, v in t.items():
        for b in v["builds"]:
            h, e = converte(cl, b["link"], b.get("pontos", ""))
            if h: ok += 1
            else: falhas.append((cl, b["spec"], b["objetivo"], e))
    print("converteram", ok, "falharam", len(falhas))
    for f in falhas: print(" ", f)
