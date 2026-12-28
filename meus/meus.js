(function () {
  "use strict";
  var WORKER = "https://omurloc-armory.fahsoder.workers.dev/", SES = "murloc_sessao";
  var app = document.getElementById("app");
  var LOC = window.MT ? { de: "de_DE", es: "es_ES" }[window.MT.lang] || "en_US" : "pt_BR";   // pagina traduzida busca itens pelo nome na lingua dela
  var ses = ""; try { ses = localStorage.getItem(SES) || ""; } catch (e) {}
  var D = { personagens: [], desejos: [] }, aba = "p", tSalvar = 0, status = null;
  var QN = { POOR: "Ruim", COMMON: "Comum", UNCOMMON: "Incomum", RARE: "Raro", EPIC: "Épico", LEGENDARY: "Lendário" };

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in (attrs || {})) { if (k === "text") n.textContent = attrs[k]; else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function sair(msg) { try { localStorage.removeItem(SES); } catch (e) {} ses = ""; desenha(msg); }

  function entrar() {
    location.href = WORKER + "login?ret=" + encodeURIComponent(location.origin + location.pathname);
  }
  // quando voltar do login o nav.js guarda a sessao; se ainda nao guardou, pega do endereco
  (function () {
    var m = /[#&]sessao=([^&]+)/.exec(location.hash || "");
    if (m && m[1] !== "erro") { try { localStorage.setItem(SES, m[1]); ses = m[1]; history.replaceState(null, "", location.pathname); } catch (e) {} }
  })();

  function salvar() {
    clearTimeout(tSalvar); mostra("Salvando…");
    tSalvar = setTimeout(function () {
      fetch(WORKER + "meus", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ s: ses, personagens: D.personagens, desejos: D.desejos }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.erro === "sessao") return sair("Sua sessão expirou. Entre de novo para continuar.");
          if (!j || !j.ok) return mostra("Não consegui salvar agora. Tente de novo.", false);
          mostra("Salvo na sua conta.", true);
        }).catch(function () { mostra("Sem conexão. Não salvei ainda.", false); });
    }, 500);
  }
  function mostra(t, ok) { if (status) { status.textContent = t; status.className = "mz-status" + (ok ? " ok" : ""); } }

  function carregar() {
    app.replaceChildren(el("p", { class: "ar-muted", text: "Carregando a sua conta…" }));
    fetch(WORKER + "meus?s=" + encodeURIComponent(ses)).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.erro === "sessao") return sair("Sua sessão expirou. Entre de novo para continuar.");
      if (!j || !j.ok) { app.replaceChildren(el("p", { class: "ar-muted", text: "Não consegui carregar agora. Atualize a página em instantes." })); return; }
      D.personagens = j.personagens || []; D.desejos = j.desejos || []; desenha();
    }).catch(function () { app.replaceChildren(el("p", { class: "ar-muted", text: "Sem conexão com o servidor. Atualize a página em instantes." })); });
  }

  function desenha(aviso) {
    if (!ses) {
      app.replaceChildren(el("section", { class: "ar-card mz-login" }, [
        el("h2", { text: "Entre para guardar os seus dados" }),
        aviso ? el("p", { class: "ar-muted", text: aviso, role: "alert" }) : null,
        el("p", { class: "ar-muted", text: "É grátis e não precisa ser membro do canal. Usamos o login do Google só para reconhecer você: não lemos nome, e-mail nem foto." }),
        el("button", { type: "button", class: "ar-btn", text: "Entrar com o Google", onclick: entrar })
      ]));
      return;
    }
    status = el("p", { class: "mz-status", role: "status", "aria-live": "polite" });
    var tabs = el("div", { class: "mz-tabs", role: "tablist" }, [
      el("button", { type: "button", role: "tab", "aria-selected": aba === "p", onclick: function () { aba = "p"; desenha(); } }, ["Meus personagens", el("small", { text: "(" + D.personagens.length + ")" })]),
      el("button", { type: "button", role: "tab", "aria-selected": aba === "d", onclick: function () { aba = "d"; desenha(); } }, ["Lista de desejos", el("small", { text: "(" + D.desejos.length + ")" })])
    ]);
    app.replaceChildren(tabs, aba === "p" ? painelPersonagens() : painelDesejos(), status,
      el("p", { class: "mz-sair" }, [el("button", { type: "button", class: "mz-mini", text: "Sair da conta", onclick: function () { try { localStorage.removeItem(SES); localStorage.removeItem("murloc_codigo"); sessionStorage.clear(); } catch (e) {} location.reload(); } })]));
  }

  // ---- personagens
  function painelPersonagens() {
    var nome = el("input", { type: "text", placeholder: "Nome e sobrenome (ex.: Ai Orc)", autocomplete: "off", spellcheck: "false", "aria-label": "Nome do personagem" });
    var reg = el("select", { "aria-label": "Região" }, [el("option", { value: "us", text: "Américas (US)" }), el("option", { value: "eu", text: "Europa (EU)" })]);
    var erro = el("p", { class: "ar-muted", role: "alert" });
    var form = el("form", { class: "ar-card", onsubmit: function (e) {
      e.preventDefault();
      var n = nome.value.trim().replace(/\s+/g, " ");
      if (!/^[\p{L}'-]{2,30} [\p{L}'-]{2,30}$/u.test(n)) { erro.textContent = "Use nome e sobrenome, como: Ai Orc."; return; }
      if (D.personagens.length >= 12) { erro.textContent = "O limite é de 12 personagens."; return; }
      if (D.personagens.some(function (p) { return p.nome.toLowerCase() === n.toLowerCase() && p.regiao === reg.value; })) { erro.textContent = "Esse personagem já está na lista."; return; }
      D.personagens.push({ nome: n, regiao: reg.value, nota: "" }); salvar(); desenha();
    } }, [
      el("div", { class: "ar-row" }, [nome, el("label", {}, ["Região ", reg]), el("button", { class: "ar-btn", type: "submit", text: "Adicionar" })]),
      el("p", { class: "ar-muted", text: "No Forever o personagem é só nome e sobrenome, não existe reino. Guardamos só o nome para abrir na Armory." }), erro
    ]);
    var lista = D.personagens.length ? el("ul", { class: "mz-lista" }, D.personagens.map(function (p, i) {
      var nota = el("input", { type: "text", placeholder: "Anotação (ex.: main, ladino PvP)", maxlength: "80", value: p.nota || "", "aria-label": "Anotação de " + p.nome });
      nota.addEventListener("change", function () { p.nota = nota.value.trim(); salvar(); });
      return el("li", { class: "mz-it" }, [
        el("div", { class: "mz-n" }, [el("b", { text: p.nome }), el("small", { text: p.regiao === "eu" ? "Europa (EU)" : "Américas (US)" })]),
        el("div", { class: "mz-acoes" }, [nota,
          el("a", { class: "mz-mini", href: "../armory/?nome=" + encodeURIComponent(p.nome) + "&regiao=" + p.regiao, text: "Abrir na Armory" }),
          el("button", { type: "button", class: "mz-mini x", text: "Remover", "aria-label": "Remover " + p.nome, onclick: function () { D.personagens.splice(i, 1); salvar(); desenha(); } })])
      ]);
    })) : el("p", { class: "mz-vazio", text: "Nenhum personagem ainda. Adicione o primeiro acima." });
    return el("section", {}, [form, lista]);
  }

  // ---- desejos
  var resultados = [], msgBusca = "";
  function painelDesejos() {
    var q = el("input", { type: "text", placeholder: "Nome do item, ID ou link do Wowhead", autocomplete: "off", spellcheck: "false", "aria-label": "Buscar item" });
    var saida = el("div", { class: "mz-res" });
    function pinta() {
      saida.replaceChildren();
      if (msgBusca) saida.appendChild(el("p", { class: "ar-muted", text: msgBusca, role: "status" }));
      if (resultados.length) saida.appendChild(el("ul", { class: "mz-lista" }, resultados.map(itemLinha)));
    }
    function itemLinha(r) {
      var ja = D.desejos.some(function (d) { return d.id === r.id; });
      return el("li", { class: "mz-it" }, [
        el("div", { class: "mz-n" }, [el("b", { class: "mz-q-" + r.q, text: r.nome }), el("small", { text: (QN[r.q] || "") + (r.nivel ? " · nível " + r.nivel : "") })]),
        el("div", { class: "mz-acoes" }, [
          el("a", { class: "mz-mini", href: "https://www.wowhead.com/forever/item=" + r.id, target: "_blank", rel: "noopener", text: "Wowhead" }),
          el("button", { type: "button", class: "mz-mini", text: ja ? "Na lista" : "Adicionar", disabled: ja ? "" : false, onclick: function () {
            if (D.desejos.length >= 150) { msgBusca = "O limite é de 150 itens."; return pinta(); }
            D.desejos.push({ id: r.id, nome: r.nome, q: r.q, nota: "", ok: false }); salvar(); desenha();
          } })])
      ]);
    }
    function buscar(e) {
      e.preventDefault();
      var t = q.value.trim(); if (!t) return;
      msgBusca = "Buscando…"; resultados = []; pinta();
      var m = /item[=\/](\d{1,8})/i.exec(t) || /^(\d{1,8})$/.exec(t);
      var interno = "name." + LOC + "=" + encodeURIComponent(t.replace(/[^\p{L}\p{N} '-]/gu, "").trim().slice(0, 40)) + "&orderby=id";
      var url = m ? WORKER + "static?p=" + encodeURIComponent("data/wow/item/" + m[1]) + "&ns=static-forever&loc=" + LOC
        : WORKER + "static?p=" + encodeURIComponent("data/wow/search/item") + "&ns=static-forever&loc=" + LOC + "&q=" + encodeURIComponent(interno);
      fetch(url).then(function (r) { return r.json(); }).then(function (j) {
        if (m) { resultados = j && j.id ? [{ id: j.id, nome: j.name, q: (j.quality || {}).type || "COMMON", nivel: j.level }] : []; }
        else resultados = ((j && j.results) || []).slice(0, 12).map(function (x) { var d = x.data || {}; return { id: d.id, nome: (d.name || {})[LOC] || (d.name || {}).en_US, q: (d.quality || {}).type || "COMMON", nivel: d.level }; }).filter(function (x) { return x.id && x.nome; });
        msgBusca = resultados.length ? "" : "Não achei esse item. Tente outro nome, o ID ou o link do Wowhead."; pinta();
      }).catch(function () { msgBusca = "Não consegui buscar agora. Tente de novo."; pinta(); });
    }
    var form = el("form", { class: "ar-card", onsubmit: buscar }, [
      el("div", { class: "ar-row" }, [q, el("button", { class: "ar-btn", type: "submit", text: "Buscar" })]),
      el("p", { class: "ar-muted", text: "Dica: cole o link do item no Wowhead (a parte com item=1234) para achar na hora." }), saida
    ]);
    pinta();
    var lista = D.desejos.length ? el("ul", { class: "mz-lista" }, D.desejos.map(function (d, i) {
      var nota = el("input", { type: "text", placeholder: "Anotação (onde pegar)", maxlength: "80", value: d.nota || "", "aria-label": "Anotação de " + d.nome });
      nota.addEventListener("change", function () { d.nota = nota.value.trim(); salvar(); });
      return el("li", { class: "mz-it" + (d.ok ? " feito" : "") }, [
        el("div", { class: "mz-n" }, [el("b", { class: "mz-q-" + (d.q || "COMMON") }, [el("a", { href: "https://www.wowhead.com/forever/item=" + d.id, target: "_blank", rel: "noopener", text: d.nome })]), el("small", { text: d.ok ? "Já consegui" : (QN[d.q] || "") })]),
        el("div", { class: "mz-acoes" }, [nota,
          el("button", { type: "button", class: "mz-mini", text: d.ok ? "Desmarcar" : "Já consegui", onclick: function () { d.ok = !d.ok; salvar(); desenha(); } }),
          el("button", { type: "button", class: "mz-mini x", text: "Remover", "aria-label": "Remover " + d.nome, onclick: function () { D.desejos.splice(i, 1); salvar(); desenha(); } })])
      ]);
    })) : el("p", { class: "mz-vazio", text: "Sua lista está vazia. Busque um item acima e clique em Adicionar." });
    return el("section", {}, [form, lista]);
  }

  if (ses) carregar(); else desenha();
})();
