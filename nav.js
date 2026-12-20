// Seguranca: se a pagina for aberta dentro de outro site (clickjacking), esconde tudo e abre a pagina de verdade.
(function(){try{if(window.top!==window.self){document.documentElement.style.display="none";window.top.location.replace(window.self.location.href);}}catch(e){document.documentElement.style.display="none";}})();
// Estatisticas de visitas (Cloudflare Web Analytics: sem cookie, sem dados pessoais), so no dominio oficial.
(function(){if(location.hostname!=="omurloc.com.br")return;var s=document.createElement("script");s.type="module";s.defer=true;s.src="https://static.cloudflareinsights.com/beacon.min.js";s.setAttribute("data-cf-beacon",'{"token": "52f5a581426143e2b89b8ee1f2f4da6b"}');document.head.appendChild(s);})();
// Cabecalho: quem ja entrou como membro (codigo do mes aceito neste aparelho) nao precisa do botao Inscrever-se;
(function(){var s=document.createElement("script");s.src=document.currentScript.src.replace(/nav\.js.*$/,"site.js");s.defer=true;document.head.appendChild(s);})();
// quem entrou com o Google ve um selo "Conectado" no topo, com a opcao de sair.
(function () {
  var L = localStorage, WORKER = "https://omurloc-armory.fahsoder.workers.dev/";
  var cache = ""; try { cache = sessionStorage.getItem("murloc_prem") || ""; } catch (e) {}
  function inscrever(oculta) { document.querySelectorAll(".top .btn.sub").forEach(function (b) { b.style.display = oculta ? "none" : ""; }); }
  inscrever(cache === "premium");
  // site.js confere o codigo do mes e avisa aqui: so quem tem o codigo valido e "Membro" e nao precisa do botao Inscrever-se
  window.addEventListener("murloc-premium", function (e) {
    inscrever(e.detail === "premium");
    var m = document.querySelector(".ac-t"); if (m) m.innerHTML = "Conectado" + (e.detail === "premium" ? ' · <span class="ac-m">Membro</span>' : "");
  });
  var ses; try { ses = L.getItem("murloc_sessao"); } catch (e) {}
  if (!ses) return;
  var top = document.querySelector(".top"); if (!top) return;
  var membro = cache === "premium";
  var st = document.createElement("style");
  st.textContent = ".ac{position:relative}.ac-b{display:flex;align-items:center;gap:8px;cursor:pointer;font:800 13px var(--font);color:#fff;background:#10141b;border:2px solid #2fd06a;border-radius:999px;padding:5px 12px 5px 6px}" +
    ".ac-b:hover{box-shadow:0 0 16px #2fd06a55}.ac-g{width:24px;height:24px;border-radius:50%;background:#fff;display:grid;place-items:center}.ac-g svg{width:15px;height:15px}" +
    ".ac-d{width:8px;height:8px;border-radius:50%;background:#2fd06a;box-shadow:0 0 8px #2fd06a}.ac-m{color:#ffd21f}" +
    ".ac-menu{position:absolute;right:0;top:calc(100% + 8px);min-width:220px;background:#10141b;border:2px solid #2a2f38;border-radius:14px;padding:14px;z-index:50;display:none;box-shadow:0 14px 40px #000a}" +
    ".ac-menu.on{display:block}.ac-menu p{margin:0 0 10px;color:#9aa3b2;font-size:13px;line-height:1.4}.ac-menu b{color:#fff}" +
    ".ac-menu button{width:100%;cursor:pointer;font:800 14px var(--font);color:#fff;background:#1b2230;border:1px solid #2a2f38;border-radius:10px;padding:9px}.ac-menu button:hover{border-color:#ff6b5a;color:#ff9a8f}" +
    "@media(max-width:640px){.ac-t{display:none}.ac-b{padding:5px 10px 5px 6px}}";
  document.head.appendChild(st);
  var box = document.createElement("div"); box.className = "ac";
  box.innerHTML = '<button type="button" class="ac-b" aria-haspopup="true" aria-expanded="false" title="Conectado com o Google">' +
    '<span class="ac-g"><svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg></span>' +
    '<span class="ac-d"></span><span class="ac-t">Conectado' + (membro ? ' · <span class="ac-m">Membro</span>' : "") + "</span></button>" +
    '<div class="ac-menu" role="menu"><p><b>Você está conectado com o Google.</b><br>Seus últimos personagens ficam salvos' + (membro ? " e o código de membro fica lembrado." : ".") + '</p><button type="button">Sair</button></div>';
  var sub = top.querySelector(".btn.sub");
  top.insertBefore(box, sub || null);
  var b = box.querySelector(".ac-b"), m = box.querySelector(".ac-menu");
  b.onclick = function (e) { e.stopPropagation(); var on = m.classList.toggle("on"); b.setAttribute("aria-expanded", on); };
  document.addEventListener("click", function (e) { if (!box.contains(e.target)) m.classList.remove("on"); });
  m.querySelector("button").onclick = function () { L.removeItem("murloc_sessao"); L.removeItem("murloc_codigo"); location.reload(); };
  // confere uma vez por visita se a sessao ainda vale (expira em 90 dias)
  try {
    if (!sessionStorage.getItem("murloc_sv")) {
      sessionStorage.setItem("murloc_sv", "1");
      fetch(WORKER + "acesso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ s: ses }) }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.erro === "sessao") { L.removeItem("murloc_sessao"); box.remove(); }
      }).catch(function () {});
    }
  } catch (e) {}
})();
