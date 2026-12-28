// Navegacao do site: menu Guias com lista, trilha "Início › Guias › ..." com botão Voltar,
// "Continue explorando" no fim das páginas de guia e o bloco "Por que se inscrever".
(function () {
  var cs = document.currentScript; if (!cs) return;
  var raiz = cs.src.replace(/site\.js.*$/, "");   // arquivos (imagens, css, dados) ficam sempre na raiz
  var base = raiz;                                 // paginas: traduzidas ficam em /en/, /de/ e /es/
  var rel = location.href.split(/[?#]/)[0].slice(base.length).replace(/index\.html$/, "");
  if (rel === location.href.split(/[?#]/)[0]) return;
  var lingua = (/^(en|de|es)\//.exec(rel) || [])[1] || ""; if (lingua) { base = raiz + lingua + "/"; rel = rel.slice(3); }
  var membro = false; try { membro = !!localStorage.getItem("murloc_codigo"); } catch (e) {}
  function E(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var GUIAS = [
    { h: "profissoes/", t: "Profissões", d: "Qual escolher", i: "assets/prof/alquimia.jpg" },
    { h: "classes/", t: "Classes", d: "Guia de cada classe", i: "assets/classes/mage.jpg" },
    { h: "talentos/", t: "Talentos", d: "Builds prontas", i: "assets/classes/druid.jpg" }
  ];
  var ADD = [{ h: "addons/", t: "Addons", d: "Os nossos e os que funcionam", i: "assets/icone.png" }];
  var FERR = [
    { h: "talentos/calculadora/", t: "Calculadora de talentos", d: "Monte a sua build", i: "assets/classes/priest.jpg" },
    { h: "armory/", t: "Armory", d: "Veja seu personagem em 3D", i: "assets/classes/warrior.jpg" },
    { h: "meus/", t: "Meus personagens e desejos", d: "Sua conta grátis", i: "assets/classes/rogue.jpg" }
  ];
  var TUDO = GUIAS.concat(ADD, FERR);
  var NOMES = { druida: "Druida", cacador: "Caçador", mago: "Mago", paladino: "Paladino", sacerdote: "Sacerdote", ladino: "Ladino", xama: "Xamã", bruxo: "Bruxo", guerreiro: "Guerreiro" };
  var st = document.createElement("link"); st.rel = "stylesheet"; st.href = raiz + "site.css"; document.head.appendChild(st);

  // ---- 1) menus do topo com lista: Guias e Ferramentas
  var nav = document.querySelector(".top nav");
  function achaLink(re) { return nav && [].slice.call(nav.querySelectorAll("a")).filter(function (a) { return re.test(a.getAttribute("href") || ""); })[0]; }
  function menu(ancora, itens, todos, rotulo) {
    if (!ancora) return;
    var w = document.createElement("div"); w.className = "dd";
    ancora.parentNode.insertBefore(w, ancora); w.appendChild(ancora);
    if (rotulo) { ancora.textContent = rotulo; ancora.setAttribute("href", todos || "#"); if (!todos) ancora.addEventListener("click", function (e) { e.preventDefault(); caret.click(); }); }
    var caret = document.createElement("button"); caret.type = "button"; caret.className = "dd-c"; caret.setAttribute("aria-label", "Abrir lista"); caret.setAttribute("aria-expanded", "false"); caret.textContent = "▾";
    w.appendChild(caret);
    var m = document.createElement("div"); m.className = "dd-m"; m.setAttribute("role", "menu");
    m.innerHTML = itens.map(function (g, i) { return '<a href="' + (g.f ? "#" : base + g.h) + '" role="menuitem" data-i="' + i + '"><img src="' + raiz + g.i + '" alt="" width="34" height="34"><span><b>' + E(g.t) + "</b><small>" + E(g.d) + "</small></span></a>"; }).join("") + (todos ? '<a class="dd-all" href="' + todos + '">Ver todos →</a>' : "");
    w.appendChild(m);
    m.addEventListener("click", function (e) { var a = e.target.closest("a[data-i]"); if (a && itens[+a.dataset.i].f) { e.preventDefault(); itens[+a.dataset.i].f(); } });
    caret.onclick = function (e) { e.stopPropagation(); document.querySelectorAll(".dd.on").forEach(function (x) { if (x !== w) x.classList.remove("on"); }); var on = w.classList.toggle("on"); caret.setAttribute("aria-expanded", on); };
    document.addEventListener("click", function (e) { if (!w.contains(e.target)) { w.classList.remove("on"); caret.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") w.classList.remove("on"); });
  }
  menu(achaLink(/guias\/?$/), GUIAS, base + "guias/");
  menu(achaLink(/armory\/?$/), FERR, "", "Ferramentas");
  // Addons tem aba propria no topo: nao e guia nem ferramenta
  (function () {
    if (!nav || nav.querySelector('a[href$="addons/"]')) return;
    var ad = document.createElement("a"); ad.href = base + "addons/"; ad.textContent = "Addons";
    var antes = achaLink(/videos\/?$/); nav.insertBefore(ad, antes ? (antes.closest(".dd") || antes) : null);
  })();

  // ---- 1b) menu de celular (o menu do topo some em telas pequenas)
  var topo = document.querySelector(".top"), mp = null;
  if (topo) {
    var hb = document.createElement("button"); hb.type = "button"; hb.className = "hb"; hb.setAttribute("aria-label", "Abrir menu"); hb.setAttribute("aria-expanded", "false"); hb.innerHTML = "<span></span><span></span><span></span>";
    var sub = topo.querySelector(".btn.sub"); topo.insertBefore(hb, sub || null);
    mp = document.createElement("div"); mp.className = "mm";
    function lk(g) { return '<a href="' + base + g.h + '"><img src="' + raiz + g.i + '" alt="" width="32" height="32"><b>' + E(g.t) + "</b></a>"; }
    mp.innerHTML = '<p>Guias</p>' + GUIAS.map(lk).join("") + '<p>Addons</p>' + ADD.map(lk).join("") + '<p>Ferramentas</p>' + FERR.map(lk).join("") +
      '<p>Mais</p><a href="' + base + 'videos/"><b>Vídeos</b></a><a href="' + base + '#apoie"><b>Apoie o canal</b></a><a href="' + base + 'sobre/"><b>Sobre</b></a>';
    document.body.appendChild(mp);
    hb.onclick = function (e) { e.stopPropagation(); var on = mp.classList.toggle("on"); hb.classList.toggle("on", on); hb.setAttribute("aria-expanded", on); };
    document.addEventListener("click", function (e) { if (!mp.contains(e.target) && !hb.contains(e.target)) { mp.classList.remove("on"); hb.classList.remove("on"); } });
  }

  // ---- 1b2) idioma: mostra o atual com a bandeira; a lista abre a mesma pagina nas outras linguas
  (function () {
    if (!topo) return;
    // bandeiras desenhadas aqui: o Windows nao mostra as de emoji
    function band(d) { return '<svg class="lg-b" viewBox="0 0 24 16" aria-hidden="true" focusable="false">' + d + "</svg>"; }
    var listras = ""; for (var i = 0; i < 7; i++) listras += '<path fill="#b22234" d="M0 ' + (i * 2.4).toFixed(1) + 'h24v1.3H0z"/>';
    var estrelas = ""; for (var y = 0; y < 3; y++) for (var x = 0; x < 4; x++) estrelas += '<circle fill="#fff" cx="' + (1.6 + x * 2.3) + '" cy="' + (1.6 + y * 2.5) + '" r=".6"/>';
    var LINGUAS = [
      { c: "", l: "pt-BR", s: "PT", n: "Português (Brasil)", f: band('<path fill="#009c3b" d="M0 0h24v16H0z"/><path fill="#ffdf00" d="M12 1.8 21.6 8 12 14.2 2.4 8z"/><circle cx="12" cy="8" r="3.6" fill="#002776"/><path d="M8.7 7.2c2.4-.5 4.8.2 6.6 1.9" fill="none" stroke="#fff" stroke-width=".8"/>') },
      { c: "en", l: "en", s: "EN", n: "English", f: band('<path fill="#fff" d="M0 0h24v16H0z"/>' + listras + '<path fill="#3c3b6e" d="M0 0h10.2v8.5H0z"/>' + estrelas) },
      { c: "de", l: "de", s: "DE", n: "Deutsch", f: band('<path d="M0 0h24v5.4H0z"/><path fill="#d00" d="M0 5.3h24v5.4H0z"/><path fill="#ffce00" d="M0 10.6h24V16H0z"/>') },
      { c: "es", l: "es", s: "ES", n: "Español", f: band('<path fill="#aa151b" d="M0 0h24v16H0z"/><path fill="#f1bf00" d="M0 4h24v8H0z"/><path fill="#aa151b" d="M5.4 6h3v2.6a1.5 1.5 0 0 1-3 0z"/>') }
    ];
    var at = LINGUAS.filter(function (q) { return q.c === lingua; })[0];
    function url(q) { return raiz + (q.c ? q.c + "/" : "") + (rel.indexOf("membros") === 0 ? "armory/" : rel) + location.search + location.hash; }
    function links() { return LINGUAS.map(function (q, i) { return '<a href="' + E(url(q)) + '" lang="' + q.l + '" hreflang="' + q.l + '" data-l="' + i + '"' + (q === at ? ' aria-current="true"' : "") + ">" + q.f + "<span>" + q.n + "</span></a>"; }).join(""); }
    function segue(cx) { cx.addEventListener("click", function (e) { var a = e.target.closest("a[data-l]"); if (a) a.href = url(LINGUAS[+a.dataset.l]); }); }   // a pagina pode ter mudado o endereco (build, personagem)
    var d = document.createElement("div"); d.className = "lgd";
    d.innerHTML = '<button type="button" class="lg" aria-haspopup="true" aria-expanded="false" aria-label="Idioma: ' + at.n + '">' + at.f + '<span class="lg-n">' + at.n + '</span><span class="lg-s">' + at.s + '</span><i aria-hidden="true">▾</i></button><div class="lg-l">' + links() + "</div>";
    topo.insertBefore(d, topo.querySelector(".btn.sub") || null); segue(d);
    var b = d.firstChild;
    function abre(v) { d.classList.toggle("on", v); b.setAttribute("aria-expanded", v); }
    b.onclick = function (e) { e.stopPropagation(); abre(!d.classList.contains("on")); };
    document.addEventListener("click", function (e) { if (!d.contains(e.target)) abre(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") { abre(false); b.focus(); } });
    if (mp) { var m = document.createElement("div"); m.className = "lg-m"; m.innerHTML = "<p>Idioma</p>" + links(); mp.appendChild(m); segue(m); }
  })();

  // ---- 1c) Entrar, código premium e menu Premium
  var WORKER = "https://omurloc-armory.fahsoder.workers.dev/", KEY = "murloc_codigo", SES = "murloc_sessao", CACHE = "murloc_prem";
  var COMUNIDADE = "https://www.youtube.com/@omurloc/community", JOIN = "https://www.youtube.com/@omurloc/join";
  var gateAqui = !!document.getElementById("membros");   // na area de membros quem trata o login e o gate.js
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  var normC = function (x) { return String(x).toUpperCase().replace(/[^A-Z0-9]/g, ""); };
  var un64 = function (x) { return Uint8Array.from(atob(x), function (c) { return c.charCodeAt(0); }); };
  var pacote = null;
  function abrirCodigo(codigo) {   // true se o codigo abre o pacote deste mes (so confere a chave, igual ao gate.js)
    var p = pacote ? Promise.resolve(pacote) : fetch(raiz + "membros/pacote.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (j) { return (pacote = j); });
    return p.then(function (pk) {
      return crypto.subtle.importKey("raw", new TextEncoder().encode(normC(codigo)), "PBKDF2", false, ["deriveKey"]).then(function (bk) {
        return crypto.subtle.deriveKey({ name: "PBKDF2", salt: un64(pk.salt), iterations: pk.it, hash: "SHA-256" }, bk, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      }).then(function (kek) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: un64(pk.wiv) }, kek, un64(pk.w)); }).then(function () { return true; }, function () { return false; });
    });
  }
  function api(rota, corpo) {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 15000);
    return fetch(WORKER + rota, corpo ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo), signal: ac.signal } : { signal: ac.signal })
      .then(function (r) { return r.json(); }).catch(function () { return null; }).then(function (j) { clearTimeout(t); return j; });
  }
  // estado: "premium" (codigo vale), "expirado" (tem codigo guardado, mas nao e o deste mes) ou "nenhum"
  function resolve() {
    var raw = gateAqui ? null : sessionStorage.getItem(CACHE); if (raw) { var ix = raw.indexOf("|"); if (ix > 0 && raw.slice(ix + 1) === (ls(KEY) || "") + "|" + (ls(SES) || "")) return Promise.resolve(raw.slice(0, ix)); }   // o cache vale só enquanto código e sessão guardados forem os mesmos (destravar em /armory/ atualiza o topo das outras páginas)
    var ses = ls(SES), salvo = ls(KEY);
    function dePadrao() {
      if (!salvo) return Promise.resolve("nenhum");
      return abrirCodigo(salvo).then(function (ok) { return ok ? "premium" : "expirado"; }, function () { return "nenhum"; });
    }
    var q = ses ? api("acesso", { s: ses }).then(function (r) {
      if (r && r.erro === "sessao") { ls(SES, null); ses = null; return dePadrao(); }
      if (r && r.ok && r.codigo) return abrirCodigo(r.codigo).then(function (ok) { if (ok) { ls(KEY, r.codigo); return "premium"; } salvo = salvo || r.codigo; return "expirado"; });
      return dePadrao();
    }) : dePadrao();
    return q.then(function (e) { try { sessionStorage.setItem(CACHE, e + "|" + (ls(KEY) || "") + "|" + (ls(SES) || "")); } catch (x) {} return e; });
  }
  function sair() { ls(KEY, null); ls(SES, null); try { sessionStorage.removeItem(CACHE); sessionStorage.removeItem("murloc_sv"); } catch (e) {} location.reload(); }
  function avisa(e) { try { window.dispatchEvent(new CustomEvent("murloc-premium", { detail: e })); } catch (x) {} }

  // modal
  var modal = null;
  function abreModal(modo, msg) {   // modo: "entrar" | "codigo" | "expirado"
    if (modal) modal.remove();
    var ses = ls(SES), exp = modo === "expirado";
    modal = document.createElement("div"); modal.className = "pmod"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true");
    modal.innerHTML = '<div class="pmod-c"><button type="button" class="pmod-x" aria-label="Fechar">×</button>' +
      "<h3>" + (exp ? "O código do mês mudou" : modo === "codigo" ? "Código premium" : "Entrar") + "</h3>" +
      "<p class=\"pmod-t\">" + (exp ? "O código que estava salvo é de um mês anterior. Digite o código novo para voltar ao premium, ou pegue ele no canal."
        : modo === "codigo" ? "Digite o código do mês para liberar os recursos premium. Quem é membro do clube encontra ele no post exclusivo do canal."
        : "Entre com o Google para o site lembrar a sua conta. Se você é membro do clube, digite também o código do mês para liberar os recursos premium.") + "</p>" +
      (modo === "entrar" && !ses ? '<button type="button" class="pmod-g"><span class="pmod-gi"><svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.2 5.6c4.3-4 6.8-9.9 6.8-17z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.6 2.2-8.7 2.2-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg></span>Entrar com o Google</button><p class="pmod-o">ou use só o código</p>' : "") +
      '<div class="pmod-f"><input type="text" class="pmod-i" placeholder="' + (exp ? "NOVO CÓDIGO" : "CÓDIGO DO MÊS") + '" autocomplete="off" spellcheck="false" aria-label="Código"><button type="button" class="pmod-b">' + (exp ? "Digitar o novo código" : "Entrar com o código") + "</button></div>" +
      '<p class="pmod-e" role="alert">' + (msg || "") + "</p>" +
      '<p class="pmod-l"><a href="' + COMUNIDADE + '" target="_blank" rel="noopener">' + (exp ? "Pegar o novo código no canal" : "Pegar o código no canal") + '</a><a href="' + JOIN + '" target="_blank" rel="noopener">Virar membro (a partir de R$ 3,99)</a></p></div>';
    document.body.appendChild(modal);
    var i = modal.querySelector(".pmod-i"), b = modal.querySelector(".pmod-b"), er = modal.querySelector(".pmod-e"), g = modal.querySelector(".pmod-g");
    function fecha() { modal.remove(); modal = null; document.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") fecha(); }
    document.addEventListener("keydown", esc);
    modal.addEventListener("click", function (e) { if (e.target === modal) fecha(); });
    modal.querySelector(".pmod-x").onclick = fecha;
    if (g) g.onclick = function () { location.href = WORKER + "login?ret=" + encodeURIComponent(location.origin + location.pathname); };
    function ir() {
      var v = i.value; if (normC(v).length < 6) { er.textContent = "Digite o código completo."; return; }
      b.disabled = true; er.textContent = "Conferindo…";
      abrirCodigo(v).then(function (ok) {
        if (!ok) { er.textContent = "Código incorreto ou de um mês anterior."; b.disabled = false; return; }
        ls(KEY, v); try { sessionStorage.removeItem(CACHE); } catch (x) {}
        var sess = ls(SES); var fim = function () { er.style.color = "#6be08a"; er.textContent = "Pronto! Liberando o premium…"; setTimeout(function () { location.reload(); }, 600); };
        if (sess) api("resgatar", { s: sess, codigo: v }).then(fim, fim); else fim();
      }, function () { er.textContent = "Não consegui conferir agora. Tente de novo."; b.disabled = false; });
    }
    b.onclick = ir; i.onkeydown = function (e) { if (e.key === "Enter") ir(); };
    setTimeout(function () { i.focus(); }, 50);
  }

  // retorno do login com o Google, em qualquer pagina (na area de membros quem trata e o gate.js)
  var msgLogin = null;
  if (!gateAqui) {
    var mh = /#sessao=([^&]*)/.exec(location.hash);
    if (mh) {
      var h0 = location.hash; history.replaceState(null, "", location.pathname + location.search);
      var vv = decodeURIComponent(mh[1]);
      if (vv === "erro") msgLogin = "Não consegui entrar com o Google agora. Tente de novo ou use só o código.";
      else { ls(SES, vv); try { sessionStorage.removeItem(CACHE); sessionStorage.removeItem("murloc_sv"); } catch (e) {} }
    }
  }

  var PREM = [
    { h: "armory/#membro", t: "Simulador de equipamento", d: "Teste conjuntos antes de farmar", i: "assets/classes/rogue.jpg" },
    { h: "armory/#membro", t: "Planejador de personagem", d: "Planeje do nível 1 ao 60", i: "assets/classes/paladin.jpg" },
    { h: "guias/#raide", t: "Planejador de raide", d: "Monte a guilda no mapa", i: "assets/classes/shaman.jpg" }
  ];
  var slot = null;
  function botao(txt, cls, f) { var b = document.createElement("button"); b.type = "button"; b.className = "pm-btn " + cls; b.innerHTML = txt; b.onclick = f; return b; }
  function pinta(estado) {
    avisa(estado);
    var sub = topo && topo.querySelector(".btn.sub"), ses = ls(SES);
    if (slot) slot.remove();
    document.querySelectorAll(".pm-aviso").forEach(function (x) { x.remove(); });
    if (mp) mp.querySelectorAll(".mm-pm").forEach(function (x) { x.remove(); });
    if (topo) {
      slot = document.createElement("div"); slot.className = "pm-slot";
      if (estado === "premium") {
        var a = document.createElement("a"); a.href = "#"; slot.appendChild(a); topo.insertBefore(slot, sub || null);
        menu(a, PREM.concat([{ t: "Sair do premium", d: "Tira o código deste aparelho", i: "assets/icone.png", f: sair }]), "", "⭐ Premium");
        a.classList.add("pm-prem");
      } else if (estado === "expirado") { slot.appendChild(botao("⚠ Código novo", "exp", function () { abreModal("expirado"); })); topo.insertBefore(slot, sub || null); }
      else if (ses) { slot.appendChild(botao("🔒 Premium", "", function () { abreModal("codigo"); })); topo.insertBefore(slot, sub || null); }
      else { slot.appendChild(botao("Entrar", "", function () { abreModal("entrar"); })); topo.insertBefore(slot, sub || null); }
    }
    if (estado === "expirado" && topo && !sessionStorage.getItem("murloc_av")) {
      var av = document.createElement("div"); av.className = "pm-aviso";
      av.innerHTML = '<span>O código do mês mudou. Digite o novo para voltar ao premium.</span><button type="button">Digitar o novo código</button><button type="button" class="x" aria-label="Fechar">×</button>';
      av.children[1].onclick = function () { abreModal("expirado"); };
      av.children[2].onclick = function () { av.remove(); try { sessionStorage.setItem("murloc_av", "1"); } catch (e) {} };
      topo.insertAdjacentElement("afterend", av);
    }
    if (mp) {
      var par = document.createElement("div"); par.className = "mm-pm";
      var lk = function (g) { return '<a href="' + base + g.h + '"><img src="' + raiz + g.i + '" alt="" width="32" height="32"><b>' + E(g.t) + "</b></a>"; };
      if (estado === "premium") par.innerHTML = "<p>⭐ Premium</p>" + PREM.map(lk).join("") + '<a href="#" data-sair><b>Sair do premium</b></a>';
      else par.innerHTML = '<a href="#" data-ab><b>' + (estado === "expirado" ? "⚠ Digitar o código novo" : ses ? "🔒 Premium: digitar o código" : "Entrar / código premium") + "</b></a>";
      mp.insertBefore(par, mp.firstChild);
      par.addEventListener("click", function (e) {
        var x = e.target.closest("a"); if (!x) return;
        if (x.hasAttribute("data-sair")) { e.preventDefault(); sair(); }
        if (x.hasAttribute("data-ab")) { e.preventDefault(); mp.classList.remove("on"); var hb2 = document.querySelector(".hb"); if (hb2) hb2.classList.remove("on"); abreModal(estado === "expirado" ? "expirado" : ses ? "codigo" : "entrar"); }
      });
    }
  }
  if (msgLogin) setTimeout(function () { abreModal("entrar", msgLogin); }, 300);
  resolve().then(pinta, function () { pinta("nenhum"); });
  window.murlocPremium = { abrir: abreModal, estado: resolve };

  // ---- 2) trilha + botão Voltar
  var main = document.querySelector("main");
  var parts = rel.split("/").filter(Boolean), crumbs = null;
  var secao = parts[0];
  if (main && parts.length) {
    var titulo = (document.querySelector("h1") || {}).textContent || document.title;
    var nomeSec = { guias: "Guias", profissoes: "Profissões", classes: "Classes", talentos: "Talentos", addons: "Addons", armory: "Armory", meus: "Meus personagens e desejos", videos: "Vídeos", sobre: "Sobre", privacidade: "Privacidade" }[secao] || titulo;
    crumbs = [["Início", base]];
    var guia = ["profissoes", "classes", "talentos"].indexOf(secao) > -1 && parts[1] !== "calculadora";
    if (guia) crumbs.push(["Guias", base + "guias/"]);
    if (secao === "talentos" && parts[1] === "calculadora") crumbs.push(["Calculadora de talentos", ""]);
    else if (secao === "classes" && parts.length > 1) { crumbs.push(["Classes", base + "classes/"]); crumbs.push([NOMES[parts[1]] || parts[1], ""]); }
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
  if (main && foot && ["profissoes", "classes", "talentos", "addons", "armory", "meus"].indexOf(secao) > -1) {
    var atual = rel.indexOf("talentos/calculadora") === 0 ? "talentos/calculadora/" : secao + "/";
    var outros = TUDO.filter(function (g) { return g.h !== atual; });
    var ex = document.createElement("section"); ex.className = "next";
    ex.innerHTML = "<h2>Continue explorando</h2><div class=\"next-g\">" + outros.map(function (g) {
      return '<a href="' + base + g.h + '"><img src="' + raiz + g.i + '" alt="" width="46" height="46"><span><b>' + E(g.t) + "</b><small>" + E(g.d) + "</small></span></a>";
    }).join("") + "</div>";
    main.appendChild(ex);
  }

  // ---- 3b) rodape igual em todas as paginas
  if (foot) {
    var fl = [].slice.call(foot.querySelectorAll("p")).filter(function (x) { return x.querySelector('a[href$="privacidade/"]'); })[0];
    if (fl) fl.innerHTML = [["", "Início"], ["guias/", "Guias"], ["classes/", "Classes"], ["talentos/", "Talentos"], ["addons/", "Addons"], ["armory/", "Armory"], ["videos/", "Vídeos"], ["sobre/", "Sobre"], ["privacidade/", "Privacidade"]].map(function (l) { return '<a href="' + base + l[0] + '">' + l[1] + "</a>"; }).join(" · ");
  }

  // ---- 4) por que se inscrever (nao aparece em paginas legais)
  if (membro || rel.indexOf("membros") === 0 || rel.indexOf("privacidade") === 0) return;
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

  // ---- 5) campos sem rotulo ganham um (leitores de tela): usa o texto de exemplo do campo
  function rotula() { [].slice.call(document.querySelectorAll("input")).forEach(function (i) {
    if (i.type === "hidden" || i.getAttribute("aria-label") || i.title || (i.id && document.querySelector('label[for="' + i.id + '"]')) || i.closest("label")) return;
    var t = i.getAttribute("placeholder"); if (t) i.setAttribute("aria-label", t); }); }
  rotula();
  try { new MutationObserver(rotula).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
