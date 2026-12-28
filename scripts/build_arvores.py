"""Baixa as arvores de talento OFICIAIS do WoW Forever (API da Blizzard, via Worker do site) e grava data/arvores.json.
Uso: python scripts/build_arvores.py   (so stdlib; roda quando sair patch novo)"""
import sys, json, re, urllib.request, urllib.parse, concurrent.futures as cf, pathlib, time
W = "https://omurloc-armory.fahsoder.workers.dev/static"
LOC = sys.argv[1] if len(sys.argv) > 1 else "pt_BR"   # python scripts/build_arvores.py en_US grava a versao em ingles
OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / ("arvores.json" if LOC == "pt_BR" else "arvores_en.json")

def get(path, ns="static-forever", tentativas=4):
    q = urllib.parse.urlencode({"p": path, "ns": ns, "regiao": "eu", "loc": LOC})
    for i in range(tentativas):
        try:
            with urllib.request.urlopen(urllib.request.Request(f"{W}?{q}", headers={"User-Agent": "omurloc-site"}), timeout=40) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as e:
            time.sleep(1.5 * (i + 1)); err = e
    raise err

idx = get("data/wow/talent-tree/index")
arvores = []
for t in idx["spec_talent_trees"]:
    m = re.search(r"talent-tree/(\d+)/playable-specialization/(\d+)", t["key"]["href"])
    arvores.append((int(m.group(1)), int(m.group(2))))
print(len(arvores), "arvores")
dados = list(cf.ThreadPoolExecutor(6).map(lambda a: get(f"data/wow/talent-tree/{a[0]}/playable-specialization/{a[1]}"), arvores))

spells = sorted({r["tooltip"]["spell_tooltip"]["spell"]["id"] for d in dados for n in d["spec_talent_nodes"] for r in n["ranks"][:1] if r.get("tooltip", {}).get("spell_tooltip")})
print(len(spells), "magias para icones")
def icone(sid):
    try:
        j = get(f"data/wow/media/spell/{sid}")
        return sid, j["assets"][0]["file_data_id"]
    except Exception:
        return sid, None
ic = dict(cf.ThreadPoolExecutor(8).map(icone, spells))

classes = {}
for d in dados:
    c = d["playable_class"]; cl = classes.setdefault(c["name"], {"id": c["id"], "especs": []})
    nos = []
    por_id = {n["id"]: n for n in d["spec_talent_nodes"]}
    for n in d["spec_talent_nodes"]:
        r1 = n["ranks"][0]; tt = r1["tooltip"]; sp = tt.get("spell_tooltip") or {}
        sid = (sp.get("spell") or {}).get("id")
        desc = [(r["tooltip"].get("spell_tooltip") or {}).get("description", "") for r in n["ranks"]]
        extra = {k: v for k, v in (("custo", sp.get("power_cost")), ("alcance", sp.get("range")), ("lancamento", sp.get("cast_time")), ("recarga", sp.get("cooldown"))) if v}
        nos.append({"id": n["id"], "l": n["display_row"], "c": n["display_col"], "max": len(n["ranks"]), "nome": tt["talent"]["name"],
                    "icone": ic.get(sid), "desc": desc, "ativo": n["node_type"]["type"] == "ACTIVE", **({"info": extra} if extra else {}),
                    "lig": sorted(set((n.get("locked_by") or []) + (n.get("unlocks") or [])))})
    # pre-requisito: o talento de baixo (linha maior) exige o de cima com todos os pontos
    req = {}
    for n in nos:
        for o in n["lig"]:
            m = next((x for x in nos if x["id"] == o), None)
            if m and m["l"] < n["l"]: req[n["id"]] = m["id"]
    for n in nos:
        n["req"] = req.get(n["id"]); n.pop("lig")
    minc = min(n["c"] for n in nos)  # a coluna vem numerada pela classe inteira; normaliza para 1..4 dentro da arvore
    for n in nos: n["c"] = n["c"] - minc + 1
    cl["especs"].append({"id": d["playable_specialization"]["id"], "nome": d["name"], "_ordem": minc, "nos": sorted(nos, key=lambda x: (x["l"], x["c"]))})
for cl in classes.values():
    cl["especs"].sort(key=lambda e: e["_ordem"])
    for e in cl["especs"]: e.pop("_ordem")
out = {"fonte": "API oficial da Blizzard (WoW Forever)", "namespace": idx["_links"]["self"]["href"].split("namespace=")[1], "classes": classes}
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("gravado", OUT, OUT.stat().st_size // 1024, "KB;", sum(len(e["nos"]) for c in classes.values() for e in c["especs"]), "talentos")
