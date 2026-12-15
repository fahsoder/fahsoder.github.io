// Navegacao do site: menu Guias com lista, trilha "Início › Guias › ..." com botão Voltar,
// "Continue explorando" no fim das páginas de guia e o bloco "Por que se inscrever".
(function () {
  var cs = document.currentScript; if (!cs) return;
  var base = cs.src.replace(/site\.js.*$/, "");
  var rel = location.href.split(/[?#]/)[0].slice(base.length).replace(/index\.html$/, "");
  if (rel === location.href.split(/[?#]/)[0]) return;
  var membro = false; try { membro = !!localStorage.getItem("murloc_codigo"); } catch (e) {}
  function E(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var GUIAS = [
    { h: "profissoes/", t: "Profissões", d: "Qual escolher", i: "assets/prof/alquimia.jpg" },
    { h: "classes/", t: "Classes", d: "Guia de cada classe", i: "assets/classes/mage.jpg" },
    { h: "talentos/", t: "Talentos", d: "Builds prontas", i: "assets/classes/druid.jpg" },
    { h: "talentos/calculadora/", t: "Calculadora de talentos", d: "Monte a sua", i: "assets/classes/priest.jpg" },
    { h: "addons/", t: "Addons", d: "Os que funcionam", i: "assets/icone.png" },
    { h: "armory/", t: "Armory", d: "Veja seu personagem", i: "assets/classes/warrior.jpg" }
  ];
  var NOMES = { druida: "Druida", cacador: "Caçador", mago: "Mago", paladino: "Paladino", sacerdote: "Sacerdote", ladino: "Ladino", xama: "Xamã", bruxo: "Bruxo", guerreiro: "Guerreiro" };
  var st = document.createElement("link"); st.rel = "stylesheet"; st.href = base + "site.css"; document.head.appendChild(st);

  // ---- 1) menu Guias com lista
  var nav = document.querySelector(".top nav");
  var ga = nav && [].slice.call(nav.querySelectorAll("a")).filter(function (a) { return /guias\/?$/.test(a.getAttribute("href") || ""); })[0];
  if (ga) {
    var w = document.createElement("div"); w.className = "dd";
    ga.parentNode.insertBefore(w, ga); w.appendChild(ga);
    var caret = document.createElement("button"); caret.type = "button"; caret.className = "dd-c"; caret.setAttribute("aria-label", "Abrir lista de guias"); caret.setAttribute("aria-expanded", "false"); caret.textContent = "▾";
    w.appendChild(caret);
    var m = document.createElement("div"); m.className = "dd-m"; m.setAttribute("role", "menu");
    m.innerHTML = GUIAS.map(function (g) { return '<a href="' + base + g.h + '" role="menuitem"><img src="' + base + g.i + '" alt="" width="34" height="34"><span><b>' + E(g.t) + "</b><small>" + E(g.d) + "</small></span></a>"; }).join("") + '<a class="dd-all" href="' + base + 'guias/">Ver todos os guias →</a>';
    w.appendChild(m);
    caret.onclick = function (e) { e.stopPropagation(); var on = w.classList.toggle("on"); caret.setAttribute("aria-expanded", on); };
    document.addEventListener("click", function (e) { if (!w.contains(e.target)) { w.classList.remove("on"); caret.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") w.classList.remove("on"); });
  }


  // ---- 1b) menu de celular (o menu do topo some em telas pequenas)
  var topo = document.querySelector(".top");
  if (topo) {
    var hb = document.createElement("button"); hb.type = "button"; hb.className = "hb"; hb.setAttribute("aria-label", "Abrir menu"); hb.setAttribute("aria-expanded", "false"); hb.innerHTML = "<span></span><span></span><span></span>";
    var sub = topo.querySelector(".btn.sub"); topo.insertBefore(hb, sub || null);
    var mp = document.createElement("div"); mp.className = "mm";
    mp.innerHTML = '<p>Guias</p>' + GUIAS.map(function (g) { return '<a href="' + base + g.h + '"><img src="' + base + g.i + '" alt="" width="32" height="32"><b>' + E(g.t) + "</b></a>"; }).join("") +
      '<p>Mais</p><a href="' + base + 'videos/"><b>Vídeos</b></a><a href="' + base + '#apoie"><b>Apoie o canal</b></a><a href="' + base + 'sobre/"><b>Sobre</b></a>';
    document.body.appendChild(mp);
    hb.onclick = function (e) { e.stopPropagation(); var on = mp.classList.toggle("on"); hb.classList.toggle("on", on); hb.setAttribute("aria-expanded", on); };
    document.addEventListener("click", function (e) { if (!mp.contains(e.target) && !hb.contains(e.target)) { mp.classList.remove("on"); hb.classList.remove("on"); } });
  }

  // ---- 2) trilha + botão Voltar
  var main = document.querySelector("main");
  var parts = rel.split("/").filter(Boolean), crumbs = null;
  var secao = parts[0];
  if (main && parts.length) {
    var titulo = (document.querySelector("h1") || {}).textContent || document.title;
    var nomeSec = { guias: "Guias", profissoes: "Profissões", classes: "Classes", talentos: "Talentos", addons: "Addons", armory: "Armory", videos: "Vídeos", sobre: "Sobre", privacidade: "Privacidade" }[secao] || titulo;
    crumbs = [["Início", base]];
    var guia = ["profissoes", "classes", "talentos", "addons", "armory"].indexOf(secao) > -1;
    if (guia) crumbs.push(["Guias", base + "guias/"]);
    if (secao === "classes" && parts.length > 1) { crumbs.push(["Classes", base + "classes/"]); crumbs.push([NOMES[parts[1]] || parts[1], ""]); }
    else if (secao === "talentos" && parts[1] === "calculadora") { crumbs.push(["Talentos", base + "talentos/"]); crumbs.push(["Calculadora", ""]); }
    else crumbs.push([nomeSec, ""]);
    var pai = crumbs[crumbs.length - 2][1];
    var bar = document.createElement("div"); bar.className = "crumbs";
    bar.innerHTML = '<a class="back" href="' + pai + '">← Voltar</a><nav aria-label="Você está em">' + crumbs.map(function (c, i) {
      return i === crumbs.length - 1 ? '<span aria-current="page">' + E(c[0]) + "</span>" : '<a href="' + c[1] + '">' + E(c[0]) + "</a><i>›</i>";
    }).join("") + "</nav>";
    main.insertBefore(bar, main.firstChild);
    bar.querySelector(".back").addEventListener("click", function (e) {
      try { if (document.referrer && document.referrer.indexOf(base) === 0 && history.length > 1) { e.preventDefault(); history.back(); } } catch (x) {}
    });
  }

  // ---- 3) continue explorando (fim das páginas de guia)
  var foot = document.querySelector("footer");
  if (main && foot && ["profissoes", "classes", "talentos", "addons", "armory"].indexOf(secao) > -1) {
    var outros = GUIAS.filter(function (g) { return g.h.split("/")[0] !== secao; });
    var ex = document.createElement("section"); ex.className = "next";
    ex.innerHTML = "<h2>Continue explorando</h2><div class=\"next-g\">" + outros.map(function (g) {
      return '<a href="' + base + g.h + '"><img src="' + base + g.i + '" alt="" width="46" height="46"><span><b>' + E(g.t) + "</b><small>" + E(g.d) + "</small></span></a>";
    }).join("") + "</div>";
    main.appendChild(ex);
  }

  // ---- 4) por que se inscrever
  if (membro || rel.indexOf("membros") === 0) return;
  var cta = document.createElement("section"); cta.className = "why";
  cta.innerHTML = '<div class="why-in"><h2>Por que se inscrever no O MURLOC?</h2><div class="why-g">' +
    '<div><span>🎬</span><b>Vídeos de WoW Forever toda semana</b><small>Notícias, guias e testes do jogo, em português.</small></div>' +
    '<div><span>🧰</span><b>Guias e ferramentas grátis</b><small>Tudo o que está neste site é de graça, e nasce dos vídeos.</small></div>' +
    '<div><span>🔔</span><b>Saiba na hora</b><small>Ative o sino e receba o aviso de vídeo novo.</small></div>' +
    '<div><span>⭐</span><b>Clube do canal, a partir de R$ 3,99</b><small>Selos, emojis, Shorts exclusivos, planejador de raide e escolher o tema de um vídeo.</small></div></div>' +
    '<p class="why-b"><a class="btn" href="https://www.youtube.com/@omurloc?sub_confirmation=1" target="_blank" rel="noopener">Inscrever-se grátis</a><a class="btn ghost" href="' + (rel === "" ? "#apoie" : base + "#apoie") + '">Ver o clube</a></p></div>';
  var apoie = rel === "" && document.getElementById("apoie");
  if (apoie) apoie.parentNode.insertBefore(cta, apoie);
  else if (foot) foot.parentNode.insertBefore(cta, foot);
})();
