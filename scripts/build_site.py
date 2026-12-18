# -*- coding: utf-8 -*-
"""Gera as paginas estaticas do site (conteudo no HTML, para o Google ler; politica do AdSense):
/classes/ e /classes/<classe>/ (conjuntos fabricados de raide, conjuntos de masmorra, talentos quando houver data/talentos.json),
/addons/ quando houver data/addons.json. Uso: python scripts/build_site.py"""
import json, html, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from talentos_calc import converte as _converte
E = html.escape
PUB = "ca-pub-1590515754889833"
CLASSES = [("Druida", "druida", "druid", "Couro"), ("Caçador", "cacador", "hunter", "Malha"), ("Mago", "mago", "mage", "Tecido"),
           ("Paladino", "paladino", "paladin", "Placa"), ("Sacerdote", "sacerdote", "priest", "Tecido"), ("Ladino", "ladino", "rogue", "Couro"),
           ("Xamã", "xama", "shaman", "Malha"), ("Bruxo", "bruxo", "warlock", "Tecido"), ("Guerreiro", "guerreiro", "warrior", "Placa")]
# cor oficial da classe + gradiente do tema (igual ao palco do Armory)
COR_CLASSE = {"druida": ("#ff7d0a", "#8a4a12", "#1f4a24", "#0a1408", "cai"), "cacador": ("#abd473", "#1f5a2b", "#10301a", "#06110a", "vaga"),
              "mago": ("#69ccf0", "#2b52c9", "#3a1a6b", "#08071a", "vaga"), "paladino": ("#f58cba", "#b78a2a", "#5a3a64", "#150a1c", "sobe"),
              "sacerdote": ("#ffffff", "#7f93b8", "#2b3a58", "#0a0f1c", "sobe"), "ladino": ("#fff569", "#5a5a1a", "#1c2a2a", "#070b0b", "vaga"),
              "xama": ("#2f8cff", "#0b5a8e", "#0a2a52", "#040c1a", "cai"), "bruxo": ("#a58cff", "#4a1a78", "#1b3a12", "#0a0612", "sobe"),
              "guerreiro": ("#e0a46a", "#7a1d12", "#2a0d0a", "#0c0504", "sobe")}
TIPO = {"cloth": "Tecido", "leather": "Couro", "mail": "Malha", "plate": "Placa"}
SET_CLASSE = {"The Elements": ["Xamã"], "Beaststalker Armor": ["Caçador"], "Shadowcraft Armor": ["Ladino"], "Wildheart Raiment": ["Druida"],
              "Vestments of the Devout": ["Sacerdote"], "Magister's Regalia": ["Mago"], "Dreadmist Raiment": ["Bruxo"], "Battlegear of Valor": ["Guerreiro"],
              "Lightforge Armor": ["Paladino"], "Spider's Kiss": ["Ladino"], "Dal'Rend's Arms": ["Guerreiro", "Ladino"]}
SLOT = {"head": "Cabeça", "shoulder": "Ombros", "chest": "Peito", "wrist": "Pulsos", "hands": "Mãos", "waist": "Cintura", "legs": "Pernas", "feet": "Pés",
        "finger": "Anel", "main hand": "Mão principal", "one-hand": "Uma mão", "two-hand": "Duas mãos", "off hand": "Mão secundária"}


def page(title, desc, slug, body, depth, ads=True, nav_extra="", css="", js="", bodycls="", bodystyle=""):
    up = "../" * depth
    battr = (f' class="{bodycls}"' if bodycls else "") + (f' style="{bodystyle}"' if bodystyle else "")
    ad = f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={PUB}" crossorigin="anonymous"></script>' if ads else ""
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{E(title)}</title>
  <meta name="description" content="{E(desc)}" />
  <meta property="og:title" content="{E(title)}" />
  <meta property="og:description" content="{E(desc)}" />
  <meta property="og:image" content="https://omurloc.com.br/assets/og.jpg" />
  <meta name="theme-color" content="#07090d" />
  <meta name="google-adsense-account" content="{PUB}" />
  <link rel="canonical" href="https://omurloc.com.br/{slug}" />
  <link rel="icon" href="{up}assets/favicon.png" type="image/png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Exo+2:ital,wght@0,400;0,600;0,700;1,700;1,800;1,900&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{up}styles.css" />
  <link rel="stylesheet" href="{up}tools.css" />
  {css}
  {ad}
</head>
<body{battr}>
  <header class="top">
    <a class="brand" href="{up}"><img src="{up}assets/icone.png" alt="" width="40" height="40" /><span class="brand-text">O MURLOC</span></a>
    <nav><a href="{up}guias/">Guias</a><a href="{up}armory/">Armory</a><a href="{up}videos/">Vídeos</a><a href="{up}#apoie">Apoie</a></nav>
    <a class="btn sub" href="https://www.youtube.com/@omurloc?sub_confirmation=1" target="_blank" rel="noopener">Inscrever-se</a>
  </header>
  <main class="tool">
{body}
  </main>
  <footer>
    <span class="brand-text">O MURLOC</span>
    <p><a href="{up}">Início</a> · <a href="{up}guias/">Guias</a> · <a href="{up}classes/">Classes</a> · <a href="{up}videos/">Vídeos</a> · <a href="{up}sobre/">Sobre</a> · <a href="{up}privacidade/">Privacidade</a></p>
    <p class="muted">O MURLOC é um projeto de fã, sem ligação com a Blizzard Entertainment.</p>
  </footer>
  <script src="{up}nav.js" defer></script>
  {js}
  {"<script>document.querySelectorAll('.adsbygoogle').forEach(()=>{try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}})</script>" if ads else ""}
</body>
</html>
"""


AD = f'<div class="ad-slot"><ins class="adsbygoogle" style="display:block" data-ad-client="{PUB}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>'


def nav_extra():
    s = ""
    if (R / "data" / "talentos.json").exists(): s += '<a href="{up}talentos/">Talentos</a>'
    if (R / "data" / "addons.json").exists(): s += '<a href="{up}addons/">Addons</a>'
    s += '<a href="{up}armory/">Armory</a><a href="{up}membros/">Membros</a>'
    return s


def tabs_html(abas):
    return '<div class="cls-tabs" role="tablist">' + "".join(
        f'<button type="button" class="cls-tab{" on" if i == 0 else ""}" data-t="{k}" role="tab"><span class="ti">{ic}</span><span>{E(nm)}</span></button>'
        for i, (k, ic, nm) in enumerate(abas)) + "</div>"


def build_classes():
    raide = json.load(open(R / "data" / "conjuntos_raide.json", encoding="utf-8"))
    masm = json.load(open(R / "data" / "conjuntos_masmorra.json", encoding="utf-8"))
    tal = json.load(open(R / "data" / "talentos.json", encoding="utf-8")) if (R / "data" / "talentos.json").exists() else {}
    arv = json.load(open(R / "data" / "arvores.json", encoding="utf-8"))["classes"]
    idx_calc = {n: i for i, n in enumerate(arv)}
    CSS = '<link rel="stylesheet" href="{up}classes/classes.css" />'
    JS = '<script src="{up}classes/classes.js" defer></script>'
    cards = ""
    for nome, slug, en, arm in CLASSES:
        r = raide["classes"][nome]
        cor, c0, c1, c2, modo = COR_CLASSE[slug]
        cards += (f'<a class="pick" href="{slug}/" data-slug="{slug}" data-nome="{E(nome)}" data-info="{arm} · {len(r["sets"])} {"conjuntos" if len(r["sets"]) > 1 else "conjunto"} de raide" '
                  f'style="--cc:{cor};--c0:{c0};--c1:{c1};--c2:{c2}"><span class="pick-ic"><img src="../assets/classes/{en}.jpg" alt="" width="96" height="96"></span>'
                  f'<b>{E(nome)}</b><small>{arm}</small></a>')
        st = f"--cc:{cor};--c0:{c0};--c1:{c1};--c2:{c2}"
        # ---- abas
        abas = []
        paineis = []
        if nome in tal:
            abas.append(("talentos", "🌳", "Talentos"))
            paineis.append(("talentos", render_talentos(nome, tal[nome])))
        abas.append(("raide", "🏰", "Conjunto de raide"))
        pr = '<div class="sets">'
        for sname, spec, bon in r["sets"]:
            dots = "".join(f'<li><span class="dt">{n}</span><span>{E(x)}</span></li>' for n, x in zip((2, 3, 4, 5), bon))
            pr += f'<article class="set"><h3>{E(sname)}</h3><p class="tag">{E(spec)} · {E(r["prof"])}</p><ul class="bon">{dots}</ul></article>'
        pr += '</div>'
        pr += (f'<p class="note">Quer saber se vale pegar {E(r["prof"])}? <a class="btn ghost" href="../../profissoes/">Ver o guia de profissões</a></p>'
               '<details class="rules-d"><summary>Regras dos conjuntos fabricados</summary><ul class="rules">' + "".join(f"<li>{E(x)}</li>" for x in raide["_regras"]) + "</ul></details>")
        paineis.append(("raide", pr))
        mine = [s for s in masm if nome in SET_CLASSE.get(s["n"], []) or (s["n"] not in SET_CLASSE and any(TIPO.get(t) == arm for t in s["tipo"]))]
        mine.sort(key=lambda s: s["req"] or 0)
        abas.append(("masmorra", "🛡️", "Conjuntos de masmorra"))
        pm = '<div class="sets mini">'
        for s in mine:
            lis = "".join(f'<li><span class="dt">{n}</span><span>{E(x)}</span></li>' for n, x in s["bonus"])
            pcs = "".join(f"<li>{E(p['n'])} <span class='muted'>({SLOT.get(p['slot'], p['slot'])}) · {E(p['src'][0][0])}{' · ' + E(p['src'][0][1]) if p['src'][0][1] not in ('Trash', 'Trash Drop') and not p['src'][0][1].startswith('(') else ''}</span></li>" for p in s["pecas"])
            feito = "feito pra " + E(nome) if nome in SET_CLASSE.get(s["n"], []) else "serve pra sua armadura"
            pm += (f'<details class="set"><summary><b>{E(s["n"])}</b><span class="lv">Nível {s["req"]}</span><span class="tg">{feito} · {len(s["pecas"])} peças</span></summary>'
                   f'<ul class="bon">{lis}</ul><p class="tag">Onde cai cada peça</p><ul class="pcs">{pcs}</ul></details>')
        pm += "</div>"
        paineis.append(("masmorra", pm))
        hub = f'<div class="cls-atalhos"><a class="btn" href="../../talentos/calculadora/#c={idx_calc.get(nome, 0)}">🌳 Montar minha build</a><a class="btn ghost" href="../../armory/">🧙 Ver meu personagem</a><a class="btn ghost" href="../../profissoes/">🔨 Profissões</a></div>'
        painel_html = "".join(f'<section class="cls-panel" id="p-{k}"{"" if i == 0 else " hidden"}>{h}</section>' for i, (k, h) in enumerate(paineis))
        b = f"""    <section class="cls-hero" style="{st}" data-modo="{modo}">
      <canvas class="cls-fx" aria-hidden="true"></canvas>
      <img class="cls-bigic" src="../../assets/classes/{en}.jpg" alt="">
      <div class="cls-hero-in">
        <p class="kicker">Classe · WoW Forever</p>
        <h1>{E(nome)}</h1>
        <p class="cls-chips"><span>🧵 {arm}</span><span>🔨 {E(r["prof"])}</span><span>📅 Raides: 09/12/2026</span></p>
      </div>
    </section>
    <div class="cls-body" style="{st}">
      {tabs_html(abas)}
      {painel_html}
      {hub}
    </div>
"""
        b += "    " + AD + "\n"
        b += '    <p class="sources">Fontes: banco de dados do Wowhead para o WoW Forever (atributos e bônus liberados por hotfix; a Blizzard confirmou ao Wowhead que os bônus dos conjuntos fabricados são provisórios) e anúncio oficial das raides da Blizzard. Conferido em novembro de 2026.</p>\n'
        b += '    <nav class="cls-others" aria-label="Outras classes">' + "".join(
            f'<a href="../{s}/" title="{E(n)}" style="--cc:{COR_CLASSE[s][0]}"><img src="../../assets/classes/{e}.jpg" alt="{E(n)}" width="48" height="48"></a>' for n, s, e, _ in CLASSES if s != slug) + "</nav>"
        d = R / "classes" / slug; d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(page(f"{nome} no WoW Forever: tier set, conjuntos e talentos — O MURLOC",
                                           f"{nome} no WoW Forever: builds de talento, conjunto de raide fabricado ({r['prof']}), bônus, conjuntos de masmorra e onde cai cada peça.",
                                           f"classes/{slug}/", b, 2, css=CSS.replace("{up}", "../../"), js=JS.replace("{up}", "../../"),
                                           bodycls="cls-page", nav_extra=nav_extra().replace("{up}", "../../")), encoding="utf-8")
    body = f"""    <section class="cls-index">
      <p class="kicker">Classes · WoW Forever</p>
      <h1>Escolha sua classe</h1>
      <div class="picks">{cards}</div>
      <p class="pick-info" id="pick-info" aria-live="polite">Toque em uma classe</p>
    </section>
"""
    (R / "classes" / "index.html").write_text(page("Classes do WoW Forever: tier sets, conjuntos e talentos — O MURLOC",
                                                    "Guia por classe do WoW Forever: tier set fabricado, profissão, bônus e conjuntos de masmorra das 9 classes.",
                                                    "classes/", body, 1, ads=False, css=CSS.replace("{up}", "../"), js=JS.replace("{up}", "../"),
                                                    bodycls="cls-idx", nav_extra=nav_extra().replace("{up}", "../")), encoding="utf-8")


def calc_link(classe, x, prefixo):
    """Link da build na NOSSA calculadora, ja com os talentos marcados; None se nao converter."""
    h, _ = _converte(classe, x.get("link"), x.get("pontos", ""))
    return f"{prefixo}talentos/calculadora/#{h}" if h else None


def render_talentos(nome, t):
    from collections import OrderedDict
    g = OrderedDict()
    for x in t.get("builds", []):
        g.setdefault(x["spec"], []).append(x)
    ic = {"upar": "⬆️", "raide": "🏰", "masmorra": "🛡️", "pvp": "🏆"}
    out = ""
    for spec, bs in g.items():
        rows = ""
        for x in bs:
            o = x["objetivo"].lower()
            icone = next((v for k, v in ic.items() if k in o), "📜")
            cl = calc_link(nome, x, "../../")
            bt = (f'<a class="btn ghost" href="{E(cl)}">Abrir na calculadora</a>' + (f' <a class="tb-w" href="{E(x["link"])}" target="_blank" rel="noopener">Wowhead</a>' if x["link"] else "")) if cl else (f'<a class="btn ghost" href="{E(x["link"])}" target="_blank" rel="noopener">Abrir no Wowhead</a>' if x["link"] else "")
            rows += (f'<li class="build"><span class="bi">{icone}</span><details><summary><b>{E(x["objetivo"])}</b><span class="pt">{E(x["pontos"])}</span></summary>'
                     f'<p>{E(x["chave"])}</p></details><span class="bact">{bt}</span></li>')
        out += f'<article class="spec"><h3>{E(spec)}</h3><ul class="builds">{rows}</ul></article>'
    notas = "".join(f"<li>{E(n)}</li>" for n in t.get("mudancas", []))
    res = f'<div class="specs">{out}</div>'
    if notas:
        res += f'<details class="rules-d"><summary>O que mudou no Forever</summary><ul class="rules">{notas}</ul></details>'
    if t.get("fonte"):
        res += f'<p class="sources">Fonte dos talentos: {E(t["fonte"])}</p>'
    return res


def build_talentos():
    f = R / "data" / "talentos.json"
    if not f.exists():
        return
    t = json.load(open(f, encoding="utf-8"))
    ic = {"upar": "⬆️", "raide": "🏰", "masmorra": "🛡️", "pvp": "🏆"}
    blocos = []; picks = ""
    for nome, slug, en, arm in CLASSES:
        if nome not in t:
            continue
        cor = COR_CLASSE[slug]
        specs = []
        for x in t[nome]["builds"]:
            if x["spec"] not in specs:
                specs.append(x["spec"])
        cards = ""
        for sp in specs:
            rows = ""
            for x in t[nome]["builds"]:
                if x["spec"] != sp or not x["link"]:
                    continue
                o = x["objetivo"].lower()
                icone = next((v for k, v in ic.items() if k in o), "📜")
                cl = calc_link(nome, x, "../")
                alvo = f'href="{E(cl)}"' if cl else f'href="{E(x["link"])}" target="_blank" rel="noopener"'
                wow = f'<a class="tb-w" href="{E(x["link"])}" target="_blank" rel="noopener" title="Abrir no Wowhead" aria-label="Abrir no Wowhead">↗</a>' if cl else ""
                rows += (f'<div class="tbw"><a class="tb" {alvo} title="{E(x["chave"])}"><span class="tb-i">{icone}</span>'
                         f'<span class="tb-t">{E(x["objetivo"])}</span><span class="tb-p">{E(x["pontos"])}</span></a>{wow}</div>')
            cards += f'<article class="tspec"><h3>{E(sp)}</h3><div class="tbs">{rows}</div></article>'
        picks += f'<a href="#{slug}" title="{E(nome)}" style="--cc:{cor[0]}"><img src="../assets/classes/{en}.jpg" alt="{E(nome)}" width="52" height="52"><span>{E(nome)}</span></a>'
        blocos.append(f'<section class="tcls" id="{slug}" style="--cc:{cor[0]};--c0:{cor[1]};--c1:{cor[2]}"><div class="tcls-h"><img src="../assets/classes/{en}.jpg" alt="" width="56" height="56">'
                      f'<h2>{E(nome)}</h2><a class="more" href="../classes/{slug}/#talentos">O que mudou →</a></div><div class="tspecs">{cards}</div></section>')
        if nome in ("Mago", "Ladino"):
            blocos.append("    " + AD)
    head = ('    <section class="tool-head thead"><p class="kicker">Talentos · WoW Forever</p><h1>Talentos do WoW Forever</h1>'
            '<p class="lead">Escolha a classe, escolha a build e ela abre pronta no calculador. 9 classes, 27 especializações.</p>'
            '<a class="tcalc" href="calculadora/"><b>Calculadora de talentos do site</b><span>Monte a sua build, com dados oficiais em português e link para compartilhar →</span></a>'
            f'<nav class="tpicks">{picks}</nav>'
            '<details class="tinfo"><summary>Antes de usar: o que mudou no Forever</summary><ul>'
            '<li>O Forever mudou muitos talentos em relação ao Classic: build do Classic original não serve.</li>'
            '<li>As builds de raide ainda são estimativa: as raides abrem em 09/12/2026 e os guias devem mudar depois disso.</li>'
            '<li>Raça nova: Skyborne (Horda: Druida, Caçador, Ladino, Xamã e Guerreiro; Aliança: Druida, Caçador, Mago, Ladino e Guerreiro). '
            'Combinações novas: Orc Mago, Troll Bruxo, Morto-vivo Paladino, Humano Caçador, Gnomo Sacerdote e Anão Xamã.</li></ul></details></section>')
    foot = ('    <p class="sources">Fonte: guias de talentos e de upar do Wowhead para o WoW Forever (patch 1.60.1, editados entre 04/11 e 26/11/2026) '
            'e notas de desenvolvimento da Blizzard. O O MURLOC organiza e traduz; as builds são dos guias citados.</p>')
    body = "\n".join([head] + blocos + [foot])
    (R / "talentos").mkdir(exist_ok=True)
    (R / "talentos" / "index.html").write_text(page("Talentos do WoW Forever: builds de todas as classes (upar, raide e PvP) — O MURLOC",
        "Builds de talento do WoW Forever para as 9 classes e 27 especializações: upar 1-60, raide, masmorra e PvP, com link pronto no calculador.",
        "talentos/", body, 1, nav_extra=nav_extra().replace("{up}", "../"), css='<link rel="stylesheet" href="talentos.css" />'), encoding="utf-8")


def build_guias():
    cards = [("../profissoes/", "assets/prof/alquimia.jpg", "Qual profissão escolher?", "Escolha pela meta e pela classe. Calculadora de Legado e bônus da fogueira."),
             ("../classes/", "assets/classes/mage.jpg", "Guia por classe", "Tier set, profissão, bônus e conjuntos de masmorra das 9 classes.")]
    if (R / "data" / "talentos.json").exists(): cards.append(("../talentos/", "assets/classes/druid.jpg", "Talentos", "Builds por classe e especialização, prontas para abrir."))
    ferr = [("../talentos/calculadora/", "assets/classes/priest.jpg", "Calculadora de talentos", "Monte a build com dados oficiais e compartilhe o link."),
            ("../armory/", "assets/classes/warrior.jpg", "Armory do Forever", "Busque seu personagem, veja o render 3D e baixe a foto.")]
    mk = lambda lst: "".join(f'<a class="hub" href="{h}"><img src="../{im}" alt="" width="64" height="64"><span><h3>{E(t)}</h3><p>{E(d)}</p></span><i>→</i></a>' for h, im, t, d in lst)
    c = "".join(f'<a class="hub" href="{h}"><img src="../{im}" alt="" width="64" height="64"><span><h3>{E(t)}</h3><p>{E(d)}</p></span><i>→</i></a>' for h, im, t, d in cards)
    body = f"""    <section class="tool-head"><p class="kicker">Guias · WoW Forever</p><h1>Guias do WoW Forever</h1>
      <p class="lead">Ferramentas e listas pra decidir rápido antes de logar, feitas pelo canal O MURLOC com base nos anúncios da Blizzard e nos dados do jogo.</p></section>
    <section class="block"><div class="hubs">{c}</div></section>
    <section class="block"><div class="block-head"><h2>Ferramentas</h2><span class="hint">Para usar, não só ler</span></div><div class="hubs">{mk(ferr)}</div></section>
    <section class="block" id="raide"><div class="block-head"><h2>Planejador de raide <span class="hint">para membros do clube</span></h2></div>
      <div id="membros" data-ferramentas="raide"><div class="mloading" role="status" aria-live="polite"><div class="ml-nad"><img src="../assets/icone.png" alt=""><i></i><i></i><i></i><i></i></div><b>Mrglglgl</b><small>Abrindo a área de membros</small></div></div></section>
    <script src="../membros/gate.js"></script>"""
    (R / "guias").mkdir(exist_ok=True)
    (R / "guias" / "index.html").write_text(page("Guias do WoW Forever — O MURLOC", "Guias e ferramentas do WoW Forever: profissões, classes e talentos.", "guias/", body, 1, ads=False,
                                                nav_extra=nav_extra().replace("{up}", "../"), css='<link rel="stylesheet" href="guias.css" />'), encoding="utf-8")


def build_addons():
    f = R / "data" / "addons.json"
    if not f.exists(): return
    a = json.load(open(f, encoding="utf-8"))
    # nomes de classe sem o prefixo "ad-": bloqueadores de anuncio escondem esses elementos
    proprios = [x for c in a["categorias"] for x in c["addons"] if x.get("proprio")]
    cats = [(i, c) for i, c in enumerate(a["categorias"]) if any(not x.get("proprio") for x in c["addons"])]
    chips = '<button class="chip on" data-cat="*">Todos</button>' + "".join(f'<button class="chip" data-cat="{i}">{E(c["cat"])}</button>' for i, c in cats) + '<button class="chip" data-cat="sem">Sem versão confirmada</button>'

    def card(i, x, sem=False):
        proprio = x.get("proprio")
        alvo = "" if proprio else ' target="_blank" rel="noopener nofollow"'
        btn = ("Baixar addon" if proprio else ("Ver página" if sem else "Baixar no CurseForge"))
        txt = x["situacao"] if sem else x["faz"]
        det = f'<p class="addon-note">{E(x["evid"])}</p>' if proprio else ("" if sem else f'<details><summary>Versão do Forever</summary><p>{E(x["evid"])}</p></details>')
        cls = "addon-card" + (" semv" if sem else "") + (" meu" if proprio else "")
        return (f'<article class="{cls}" data-cat="{"sem" if sem else i}" data-n="{E(x["n"]).lower()}"><div class="addon-ic" style="--h:{(sum(map(ord, x["n"])) * 37) % 360}">{E(x["n"][:1])}</div>'
                f'<h3>{E(x["n"])}{"<span class=tag>Feito por nós</span>" if proprio else ("<span class=tag warn>Sem versão</span>" if sem else "")}</h3><p>{E(txt)}</p>{det}'
                f'<a class="addon-btn" href="{E(x["link"])}"{alvo}>{btn}</a></article>')

    b = f"""    <section class="tool-head"><p class="kicker">Addons · WoW Forever</p><h1>Addons do WoW Forever</h1>
      <p class="lead">Primeiro os addons feitos pelo O MURLOC. Abaixo, os de outros autores que funcionam no Forever, com versão conferida em {a["conferido"]}.</p></section>
    <section class="addon-sec" id="nossos"><div class="addon-head"><h2>Feitos pelo O MURLOC</h2><span class="hint">Criados e testados por nós no Forever</span></div>
    <div class="addon-grid addon-own">
"""
    for x in proprios: b += "      " + card(0, x) + "\n"
    b += '    </div></section>\n'
    b += f"""    <section class="addon-sec" id="outros"><div class="addon-head"><h2>Outros addons que funcionam no Forever</h2><span class="hint">De outros autores. Escolha uma categoria ou busque pelo nome.</span></div>
    <div class="addon-bar"><input id="aq" type="search" placeholder="Buscar addon…" aria-label="Buscar addon" /><div class="chips">{chips}</div></div>
    <div class="addon-grid" id="agrade">
"""
    n = 0
    for i, c in cats:
        for x in c["addons"]:
            if x.get("proprio"): continue
            b += "      " + card(i, x) + "\n"; n += 1
            if n == 6: b += "      " + AD + "\n"
    for x in a["sem_confirmacao"]: b += "      " + card("sem", x, True) + "\n"
    b += '    </div>\n    <p class="addon-vazio" id="avazio" hidden>Nenhum addon com esse nome.</p></section>\n'
    b += '    <p class="sources">Fontes: ' + "; ".join(E(x) for x in a["fontes"]) + '. Os addons de outros autores são deles; o O MURLOC só indica. Baixe sempre do link oficial.</p>'
    (R / "addons").mkdir(exist_ok=True)
    (R / "addons" / "index.html").write_text(page("Addons do WoW Forever: os do canal e os que funcionam (2026) — O MURLOC",
        "Addons do WoW Forever: os feitos pelo O MURLOC e uma lista dos que funcionam (Questie, Auctionator, DBM, Details e mais), com link oficial e versão conferida.",
        "addons/", b, 1, nav_extra=nav_extra().replace("{up}", "../"),
        css='<link rel="stylesheet" href="addons.css" />', js='<script src="addons.js" defer></script>'), encoding="utf-8")


def build_home():
    p = R / "index.html"; s = p.read_text(encoding="utf-8")
    import re
    nav = ""
    if (R / "data" / "talentos.json").exists(): nav += '<a href="talentos/">Talentos</a>'
    if (R / "data" / "addons.json").exists(): nav += '<a href="addons/">Addons</a>'
    nav += '<a href="armory/">Armory</a>'
    hubs = [("profissoes/", "assets/prof/alquimia.jpg", "Profissões", "Qual escolher, Legado e fogueira"),
            ("classes/", "assets/classes/mage.jpg", "Classes", "Tier set, bônus e masmorras das 9 classes"),
            ("talentos/", "assets/classes/druid.jpg", "Talentos", "Builds prontas, abertas na calculadora"),
            ("addons/", "assets/icone.png", "Addons", "Os que funcionam no Forever"),
            ("talentos/calculadora/", "assets/classes/priest.jpg", "Calculadora de talentos", "Monte e compartilhe sua build"),
            ("armory/", "assets/classes/warrior.jpg", "Armory", "Seu personagem em 3D, com foto para baixar"),
            ("videos/", "assets/banner.jpg", "Vídeos e Shorts", "Todos os vídeos do canal"),
            ("armory/#membro", "assets/classes/rogue.jpg", "Premium", "Simulador, planejadores e mais, para o clube")]
    cards = "".join(f'<a class="hub" href="{h}"><img src="{im}" alt="" width="64" height="64"><span><h3>{E(t)}</h3><p>{E(d)}</p></span><i>→</i></a>' for h, im, t, d in hubs)
    s = re.sub(r"<!--HUBS-->.*?<!--/HUBS-->", f"<!--HUBS-->{cards}<!--/HUBS-->", s, flags=re.S)
    s = re.sub(r"<!--NAV_EXTRA-->.*?<!--/NAV_EXTRA-->|<!--NAV_EXTRA-->", f"<!--NAV_EXTRA-->{nav}<!--/NAV_EXTRA-->", s, flags=re.S)
    p.write_text(s, encoding="utf-8")


if __name__ == "__main__":
    build_classes()
    build_guias()
    build_addons()
    build_talentos()
    build_home()
    print("ok classes")
